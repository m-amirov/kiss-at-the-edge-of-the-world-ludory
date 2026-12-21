// Preserve the two original thresholds across S12's variable-length prose paths.
export function correctS12Pacing(scenes,text) {
  const nodes=new Map(scenes.map(node=>[node.id,node]));
  const get=id=>{
    const node=nodes.get(id);
    if(!node) throw new Error('Missing S12 pacing node '+id);
    return node;
  };
  const put=node=>{
    if(nodes.has(node.id)) throw new Error('Duplicate S12 pacing node '+node.id);
    nodes.set(node.id,node);
  };
  const toggle=(id,from,to)=>{
    const node=get(id);
    if(node.nextSceneId!==from) throw new Error('Unexpected S12 transition '+id);
    nodes.set(id,{...node,nextSceneId:to});
  };
  const flag=id=>({flag:id});
  const all=(...terms)=>({all:terms});
  const warm=flag('damir-care-warm');
  const other={any:[flag('damir-care-neutral'),flag('damir-care-personal')]};
  const gate=(id,routes)=>put({id,beats:[{id:id+'-choice',type:'choice',
    choices:routes.map(([key,when,targetSceneId])=>({id:key,label:text('Продолжить'),when,targetSceneId})),
  }]});
  for(const [id,count] of [['intro',6],['care-warm',5],['care-neutral',6],['care-personal',6],
    ['common-a',2],['voice-damir',2],['voice-other',2],['past-listen',7],['past-pause',9],['common-c',12]]) {
    if(get('s12-'+id).beats.filter(b=>b.type==='dialogue').length!==count) {
      throw new Error('Unexpected S12 prefix length '+id);
    }
  }

  // Warm needs all eight common paragraphs; neutral/personal need seven.
  const common=get('s12-common-b');
  if(common.nextSceneId||common.beats.length!==9||common.beats.at(-1).id!=='s12-past-choice'||
     common.beats.slice(0,-1).some(b=>b.type!=='dialogue')) throw new Error('Unexpected S12 common scene');
  nodes.set(common.id,{...common,beats:common.beats.slice(0,7),nextSceneId:'s12-pacing-at-7'});
  put({id:'s12-common-8',beats:common.beats.slice(7,8),nextSceneId:'s12-pacing-at-8'});
  put({id:'s12-common-b-tail',beats:common.beats.slice(8)});
  gate('s12-pacing-at-7',[['warm',warm,'s12-common-8'],['other',other,'s12-c90']]);
  gate('s12-pacing-at-8',[['warm',warm,'s12-c90'],['other',other,'s12-common-b-tail']]);
  gate('s12-c90-resume',[['warm',warm,'s12-common-b-tail'],['other',other,'s12-common-8']]);

  // C91 occurs 1, 2, 3 or 4 paragraphs into either draft choice,
  // according to which earlier care and conversation path was read.
  const positions=[
    ['other-pause',all(other,flag('damir-past-pause'))],
    ['warm-pause',all(warm,flag('damir-past-pause'))],
    ['other-listen',all(other,flag('damir-past-listen'))],
    ['warm-listen',all(warm,flag('damir-past-listen'))],
  ];
  const resume=[];
  for(const [draft,length] of [['damir',8],['private',4]]) {
    const id='s12-draft-'+draft, node=get(id);
    if(node.nextSceneId!=='s12-common-d'||node.beats.length!==length||
       node.beats.some(b=>b.type!=='dialogue')) throw new Error('Unexpected S12 draft '+draft);
    let fragment=id;
    for(const [i,[key,match]] of positions.entries()) {
      const after=i+1, boundary=id+'-pacing-'+after;
      const next=after===length?node.nextSceneId:id+'-after-'+after;
      const part={id:fragment,beats:node.beats.slice(i,after),nextSceneId:boundary};
      if(i===0) nodes.set(id,{...node,...part}); else put(part);
      gate(boundary,[[key,match,'s12-c91'],...positions.filter(([otherKey])=>otherKey!==key)
        .map(([otherKey,when])=>[otherKey,when,next])]);
      resume.push([draft+'-'+key,all(flag('draft-shared-'+draft),match),next]);
      fragment=next;
    }
    if(length>positions.length) put({id:fragment,beats:node.beats.slice(positions.length),
      nextSceneId:node.nextSceneId});
  }
  gate('s12-c91-resume',resume);
  for(const a of ['a','b']) {
    toggle('s12-c90-answer-'+a,'s12-c91','s12-c90-resume');
    toggle('s12-c91-answer-'+a,'s13-intro','s12-c91-resume');
  }
  for(const id of ['s12-return-chocolate','s12-return-alone']) toggle(id,'s12-c90','s13-intro');
  return [...nodes.values()];
}
