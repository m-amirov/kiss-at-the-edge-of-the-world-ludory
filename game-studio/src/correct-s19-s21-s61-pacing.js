// Keep evening and letter-response thresholds at the original paragraph counts.
export function correctS19S21S61Pacing(scenes,text) {
  const nodes=new Map(scenes.map(node=>[node.id,node]));
  const get=id=>{
    const node=nodes.get(id);
    if(!node) throw new Error('Missing pacing node '+id);
    return node;
  };
  const put=node=>{
    if(nodes.has(node.id)) throw new Error('Duplicate pacing node '+node.id);
    nodes.set(node.id,node);
  };
  const redirect=(id,from,to)=>{
    const node=get(id);
    if(node.nextSceneId!==from) throw new Error('Unexpected transition '+id);
    nodes.set(id,{...node,nextSceneId:to});
  };
  const split=(id,length,last,cut,via,tail)=>{
    const node=get(id);
    if(node.beats.length!==length||(last&&node.beats.at(-1).id!==last)||
       node.beats.slice(0,last?-1:undefined).some(b=>b.type!=='dialogue')) {
      throw new Error('Unexpected original manuscript block '+id);
    }
    nodes.set(id,{...node,beats:node.beats.slice(0,cut),nextSceneId:via});
    put({...node,id:tail,beats:node.beats.slice(cut)});
  };

  // Each response is nonempty after the checkpoint, on every source path.
  const timings=[
    ['s19',22,43,'s19-photo-choice',2,6,'s22-intro',[
      ['private-photo','nick-photo-alice-private'],['no-photo','nick-photo-none'],['ask-tomorrow','nick-photo-ask-tomorrow'],
    ],['camera-free','breakfast']],
    ['s21',4,7,null,1,2,'s61-intro',[
      ['people','alice-letter-people'],['place','alice-letter-place'],['own','alice-letter-own'],
    ],['friend','bookstore']],
    ['s61',7,12,null,2,3,'s22-intro',[
      ['r-a','alice-letter-people'],['r-b','alice-letter-place'],['r-c','alice-letter-own'],
    ],['friend','bookstore']],
  ];
  if(get('s21-choice-note').beats.filter(b=>b.type==='dialogue').length!==1) {
    throw new Error('Unexpected S21 note length');
  }
  for(const [id,prompt,introLength,last,cut,length,next,replies,exits] of timings) {
    const intro=id+'-intro',tail=intro+'-tail',resume=id+'-c91-resume';
    split(intro,introLength,last,prompt,id+'-c90',tail);
    const choices=[];
    for(const [reply,flag] of replies) {
      const prefix=id+'-'+reply, targetSceneId=prefix+'-tail';
      split(prefix,length,null,cut,id+'-c91',targetSceneId);
      choices.push({id:reply,label:text('Продолжить'),when:{flag},targetSceneId});
    }
    put({id:resume,beats:[{id:resume+'-choice',type:'choice',choices}]});
    for(const a of ['a','b']) {
      redirect(id+'-c90-answer-'+a,id+'-c91',tail);
      redirect(id+'-c91-answer-'+a,next,resume);
    }
    for(const exit of exits) redirect(id+'-'+exit,id+'-c90',next);
  }
  return [...nodes.values()];
}
