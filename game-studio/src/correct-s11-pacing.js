// Restore S11 checkpoints without changing the existing camera or water decisions.
export function correctS11Pacing(scenes,text) {
  const nodes=new Map(scenes.map(node=>[node.id,node]));
  const get=id=>{
    const node=nodes.get(id);
    if(!node) throw new Error('Missing S11 pacing node '+id);
    return node;
  };
  const put=node=>{
    if(nodes.has(node.id)) throw new Error('Duplicate S11 pacing node '+node.id);
    nodes.set(node.id,node);
  };
  const standard={any:[{flag:'consent-camera-accepted'},{flag:'consent-camera-declined-respected'}]};
  const negotiated={flag:'consent-camera-negotiated'};
  const gate=(id,routes)=>put({id,beats:[{id:id+'-choice',type:'choice',
    choices:routes.map(([key,when,targetSceneId])=>({id:key,label:text('Продолжить'),when,targetSceneId})),
  }]});
  const noEffects=(id,from,to)=>{
    const node=get(id);
    if(node.nextSceneId!==from) throw new Error('Unexpected S11 pacing transition '+id);
    nodes.set(id,{...node,nextSceneId:to});
  };
  for(const [id,count] of [['s11-intro',2],['s11-camera-accepted',4],
    ['s11-camera-declined',4],['s11-camera-negotiated',3]]) {
    if(get(id).beats.filter(b=>b.type==='dialogue').length!==count) {
      throw new Error('Unexpected S11 prefix length '+id);
    }
  }
  // With a negotiated camera response, one additional shared paragraph
  // is consumed before each checkpoint. Keep one copy of every original beat.
  function window(id,cut,expectedLength,choice) {
    const node=get(id), mid=id+'-window', after=id+'-after-window', entry=id+'-pacing';
    const tail=node.beats.length>cut+1 ? id+'-tail' : node.nextSceneId;
    if(!tail||node.beats.length!==expectedLength||
       node.beats.slice(0,cut+1).some(b=>b.type!=='dialogue')) {
      throw new Error('Unexpected S11 pacing window '+id);
    }
    nodes.set(id,{...node,beats:node.beats.slice(0,cut),nextSceneId:entry});
    put({id:mid,beats:node.beats.slice(cut,cut+1),nextSceneId:after});
    if(tail===id+'-tail') put({...node,id:tail,beats:node.beats.slice(cut+1)});
    gate(entry,[['standard',standard,choice],['negotiated',negotiated,mid]]);
    gate(after,[['standard',standard,tail],['negotiated',negotiated,choice]]);
    return {mid,tail};
  }
  const first=window('s11-common-a',6,14,'s11-c90');
  gate('s11-c90-resume',[['standard',standard,first.mid],['negotiated',negotiated,first.tail]]);
  const second=[['safe-point',11,'nick-safety-changed-position'],
    ['leave-water',6,'nick-safety-deleted'],['check-rules',8,'nick-safety-asked-then-reframed']]
    .flatMap(([name,length,flag])=>{
      const w=window('s11-'+name,5,length,'s11-c91');
      return [[name+'-standard',{all:[{flag},standard]},w.mid],
        [name+'-negotiated',{all:[{flag},negotiated]},w.tail]];
    });
  gate('s11-c91-resume',second);
  for(const a of ['a','b']) {
    noEffects('s11-c90-answer-'+a,'s11-c91','s11-c90-resume');
    noEffects('s11-c91-answer-'+a,'s12-intro','s11-c91-resume');
  }
  noEffects('s11-common-b','s11-c90','s12-intro');
  return [...nodes.values()];
}
