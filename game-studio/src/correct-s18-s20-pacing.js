// In these two scenes both original decisions fall in the shared opening.
export function correctS18S20Pacing(scenes) {
  const nodes=new Map(scenes.map(node=>[node.id,node]));
  const get=id=>{
    const node=nodes.get(id);
    if(!node) throw new Error('Missing opening pacing node '+id);
    return node;
  };
  const redirect=(id,from,to)=>{
    const node=get(id);
    if(node.nextSceneId!==from) throw new Error('Unexpected opening pacing transition '+id);
    nodes.set(id,{...node,nextSceneId:to});
  };
  for(const [id,first,second,count,last,exits] of [
    ['s18',19,39,47,'s18-contact-choice',['s18-postcards','s18-song']],
    ['s20',14,29,35,'s20-dinner-choice',['s20-breakfast','s20-waterfront']],
  ]) {
    const next='s22-intro';
    const intro=get(id+'-intro'), middle=id+'-intro-middle', tail=id+'-intro-tail';
    if(nodes.has(middle)||nodes.has(tail)||intro.nextSceneId||
       intro.beats.length!==count+1||intro.beats.at(-1).id!==last||
       intro.beats.slice(0,-1).some(b=>b.type!=='dialogue')) {
      throw new Error('Unexpected canonical opening '+id);
    }
    nodes.set(intro.id,{...intro,beats:intro.beats.slice(0,first),nextSceneId:id+'-c90'});
    nodes.set(middle,{id:middle,beats:intro.beats.slice(first,second),nextSceneId:id+'-c91'});
    nodes.set(tail,{id:tail,beats:intro.beats.slice(second)});
    for(const a of ['a','b']) {
      redirect(id+'-c90-answer-'+a,id+'-c91',middle);
      redirect(id+'-c91-answer-'+a,next,tail);
    }
    for(const exit of exits) redirect(exit,id+'-c90',next);
  }
  return [...nodes.values()];
}
