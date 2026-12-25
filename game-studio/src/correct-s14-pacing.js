// Both S14 checkpoints fall in the shared passage after the tone callback.
export function correctS14Pacing(scenes) {
  const nodes=new Map(scenes.map(node=>[node.id,node]));
  const get=id=>{
    const node=nodes.get(id);
    if(!node) throw new Error('Missing S14 pacing node '+id);
    return node;
  };
  const redirect=(id,from,to)=>{
    const node=get(id);
    if(node.nextSceneId!==from) throw new Error('Unexpected S14 transition '+id);
    nodes.set(id,{...node,nextSceneId:to});
  };
  for(const [id,count] of [['s14-intro',7],['s14-tone-playful',4],['s14-tone-quiet',4]]) {
    if(get(id).beats.filter(b=>b.type==='dialogue').length!==count) throw new Error('Unexpected S14 prefix '+id);
  }
  const common=get('s14-common-a');
  if(common.nextSceneId||common.beats.length!==27||common.beats.at(-1).id!=='s14-pace-choice'||
     common.beats.slice(0,-1).some(b=>b.type!=='dialogue')||
     nodes.has('s14-common-middle')||nodes.has('s14-common-tail')) {
    throw new Error('Unexpected S14 canonical common scene');
  }
  nodes.set(common.id,{...common,beats:common.beats.slice(0,6),nextSceneId:'s14-c90'});
  nodes.set('s14-common-middle',{id:'s14-common-middle',beats:common.beats.slice(6,23),nextSceneId:'s14-c91'});
  nodes.set('s14-common-tail',{id:'s14-common-tail',beats:common.beats.slice(23)});
  for(const a of ['a','b']) {
    redirect('s14-c90-answer-'+a,'s14-c91','s14-common-middle');
    redirect('s14-c91-answer-'+a,'s15-intro','s14-common-tail');
  }
  for(const id of ['s14-gesture-walk','s14-gesture-photo']) redirect(id,'s14-c90','s15-intro');
  return [...nodes.values()];
}
