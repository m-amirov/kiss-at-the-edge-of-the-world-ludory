// Restore S13 C90 in the opening and C91 at paragraph 39 on each voice route.
export function correctS13Pacing(scenes,text) {
  const nodes=new Map(scenes.map(node=>[node.id,node]));
  const get=id=>{
    const node=nodes.get(id);
    if(!node) throw new Error('Missing S13 pacing node '+id);
    return node;
  };
  const put=node=>{
    if(nodes.has(node.id)) throw new Error('Duplicate S13 pacing node '+node.id);
    nodes.set(node.id,node);
  };
  const redirect=(id,from,to)=>{
    const node=get(id);
    if(node.nextSceneId!==from) throw new Error('Unexpected S13 transition '+id);
    nodes.set(id,{...node,nextSceneId:to});
  };
  const split=(id,length,last,cut,via,tail)=>{
    const node=get(id);
    if(node.beats.length!==length||(last&&node.beats.at(-1).id!==last)||
       node.beats.slice(0,last?-1:undefined).some(b=>b.type!=='dialogue')) {
      throw new Error('Unexpected S13 manuscript block '+id);
    }
    nodes.set(id,{...node,beats:node.beats.slice(0,cut),nextSceneId:via});
    put({...node,id:tail,beats:node.beats.slice(cut)});
  };
  const gate=(id,routes)=>put({id,beats:[{id:id+'-choice',type:'choice',
    choices:routes.map(([key,when,targetSceneId])=>({id:key,label:text('Продолжить'),when,targetSceneId})),
  }]});
  const eric={flag:'skogafoss-voice-eric'};
  const other={any:[{flag:'skogafoss-voice-nick'},{flag:'skogafoss-voice-damir'}]};
  for(const [id,count] of [['eric',6],['nick',4],['damir',4]]) {
    const node=get('s13-voice-'+id);
    if(node.beats.length!==count||node.beats.some(b=>b.type!=='dialogue')||node.nextSceneId!=='s13-common-a') {
      throw new Error('Unexpected S13 voice block '+id);
    }
  }
  split('s13-intro',29,'s13-voice-dispatch',19,'s13-c90','s13-intro-tail');
  // Eric: 28 + 6 + 5. Nick/Damir: 28 + 4 + 6 + 1, after the work choice.
  split('s13-common-a',7,'s13-work-choice',5,'s13-pacing-39','s13-common-a-tail');
  gate('s13-pacing-39',[['eric',eric,'s13-c91'],['other',other,'s13-common-a-tail']]);
  const resume=[['eric',eric,'s13-common-a-tail']];
  for(const [work,length,flag] of [['editor',12,'alice-leads-editor'],['shared',11,'alice-leads-shared']]) {
    const id='s13-work-'+work;
    split(id,length,null,1,id+'-pacing',id+'-tail');
    gate(id+'-pacing',[['eric',eric,id+'-tail'],['other',other,'s13-c91']]);
    resume.push([work,{all:[other,{flag}]},id+'-tail']);
  }
  gate('s13-c91-resume',resume);
  for(const a of ['a','b']) {
    redirect('s13-c90-answer-'+a,'s13-c91','s13-intro-tail');
    redirect('s13-c91-answer-'+a,'s14-intro','s13-c91-resume');
  }
  for(const id of ['s13-return-chocolate','s13-return-alone']) redirect(id,'s13-c90','s14-intro');
  return [...nodes.values()];
}
