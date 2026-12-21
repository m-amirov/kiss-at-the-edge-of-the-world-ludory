// Keep S15's choices on the original read counters: 19 and 39.
export function correctS15Pacing(scenes,text) {
  const nodes=new Map(scenes.map(node=>[node.id,node]));
  const get=id=>{
    const node=nodes.get(id);
    if(!node) throw new Error('Missing S15 pacing node '+id);
    return node;
  };
  const put=node=>{
    if(nodes.has(node.id)) throw new Error('Duplicate S15 pacing node '+node.id);
    nodes.set(node.id,node);
  };
  const redirect=(id,from,to)=>{
    const node=get(id);
    if(node.nextSceneId!==from) throw new Error('Unexpected S15 transition '+id);
    nodes.set(id,{...node,nextSceneId:to});
  };
  const nick={flag:'skogafoss-voice-nick'};
  const other={any:[{flag:'skogafoss-voice-eric'},{flag:'skogafoss-voice-damir'}]};
  const gate=(id,nickTarget,otherTarget)=>put({id,beats:[{id:id+'-choice',type:'choice',
    choices:[
      {id:'nick',label:text('Продолжить'),when:nick,targetSceneId:nickTarget},
      {id:'other',label:text('Продолжить'),when:other,targetSceneId:otherTarget},
    ],
  }]});
  for(const [id,count] of [['s15-intro',12],['s15-nick-voice',7],['s15-other-voice',4]]) {
    if(get(id).beats.filter(b=>b.type==='dialogue').length!==count) throw new Error('Unexpected S15 prefix '+id);
  }
  const common=get('s15-common-a');
  if(common.nextSceneId||common.beats.length!==30||common.beats.at(-1).id!=='s15-privacy-choice'||
     common.beats.slice(0,-1).some(b=>b.type!=='dialogue')) throw new Error('Unexpected S15 common block');
  // Nick enters this passage after 19 paragraphs; the other voices after 16.
  redirect('s15-nick-voice','s15-common-a','s15-c90');
  nodes.set(common.id,{...common,beats:common.beats.slice(0,3),nextSceneId:'s15-pacing-at-3'});
  put({id:'s15-common-middle',beats:common.beats.slice(3,20),nextSceneId:'s15-pacing-at-20'});
  put({id:'s15-common-21-23',beats:common.beats.slice(20,23),nextSceneId:'s15-pacing-at-23'});
  put({id:'s15-common-tail',beats:common.beats.slice(23)});
  gate('s15-pacing-at-3','s15-common-middle','s15-c90');
  gate('s15-c90-resume','s15-common-a','s15-common-middle');
  gate('s15-pacing-at-20','s15-c91','s15-common-21-23');
  gate('s15-pacing-at-23','s15-common-tail','s15-c91');
  gate('s15-c91-resume','s15-common-21-23','s15-common-tail');
  for(const a of ['a','b']) {
    redirect('s15-c90-answer-'+a,'s15-c91','s15-c90-resume');
    redirect('s15-c91-answer-'+a,'s16-intro','s15-c91-resume');
  }
  for(const id of ['s15-evening-walk','s15-evening-photo']) redirect(id,'s15-c90','s16-intro');
  return [...nodes.values()];
}
