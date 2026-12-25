// Final source timing maps for the reunion and reading chapters.
export function correctS22S23Pacing(scenes,text) {
  const nodes=new Map(scenes.map(node=>[node.id,node]));
  const get=id=>{
    const node=nodes.get(id);
    if(!node) throw new Error('Missing reunion pacing node '+id);
    return node;
  };
  const put=node=>{
    if(nodes.has(node.id)) throw new Error('Duplicate reunion pacing node '+node.id);
    nodes.set(node.id,node);
  };
  const redirect=(id,from,to)=>{
    const node=get(id);
    if(node.nextSceneId!==from) throw new Error('Unexpected reunion pacing exit '+id);
    nodes.set(id,{...node,nextSceneId:to});
  };
  const flag=id=>({flag:id});
  const any=(...terms)=>({any:terms});
  const all=(...terms)=>({all:terms});
  const gate=(id,routes)=>put({id,beats:[{id:id+'-choice',type:'choice',
    choices:routes.map(([key,when,targetSceneId])=>({id:key,label:text('Продолжить'),when,targetSceneId})),
  }]});
  const split=(id,length,last,cuts)=>{
    const node=get(id);
    if(node.beats.length!==length||(last&&node.beats.at(-1).id!==last)||
       node.beats.slice(0,last?-1:undefined).some(b=>b.type!=='dialogue')) {
      throw new Error('Unexpected reunion manuscript block '+id);
    }
    let from=0,fragment=id;
    for(const [offset,via,tail] of cuts) {
      const current={id:fragment,beats:node.beats.slice(from,offset),nextSceneId:via};
      if(from===0) nodes.set(id,{...node,...current}); else put(current);
      from=offset;fragment=tail;
    }
    put({...node,id:fragment,beats:node.beats.slice(from)});
  };
  const replies=(id,fromFirst,fromSecond,toFirst,toSecond)=>{
    for(const a of ['a','b']) {
      redirect(id+'-c90-answer-'+a,fromFirst,toFirst);
      redirect(id+'-c91-answer-'+a,fromSecond,toSecond);
    }
  };

  // The original reader shows both S17 echoes after paragraph one.
  const echoRoute='s22-s17-c90-echo-dispatch', openingTail='s22-intro-tail';
  split('s22-intro',12,null,[[1,echoRoute,openingTail]]);
  redirect(openingTail,echoRoute,'s22-weather-dispatch');
  const echo=get(echoRoute), dispatch=echo.beats[0];
  const legacy=dispatch.choices.find(o=>o.id==='legacy');
  if(legacy?.targetSceneId!=='s22-weather-dispatch') throw new Error('Unexpected S22 legacy echo');
  nodes.set(echo.id,{...echo,beats:[{...dispatch,choices:dispatch.choices.map(o=>
    o.id==='legacy'?{...o,targetSceneId:openingTail}:o)}]});
  for(const a of ['a','b']) redirect('s22-s17-c90-echo-'+a,'s22-weather-dispatch',openingTail);
  const weather=[['nick',5],['erik',5],['damir',4]];
  const weatherResume=weather.map(([key,length])=>{
    const id='s22-weather-'+key;
    split(id,length,null,[[3,'s22-c90',id+'-tail']]);
    return [key,flag('weather-choice-'+key),id+'-tail'];
  });
  gate('s22-c90-resume',weatherResume);
  const damir=flag('weather-choice-damir'), other=any(flag('weather-choice-nick'),flag('weather-choice-erik'));
  split('s22-common-a',22,'s22-repair-choice',[
    [13,'s22-at-13','s22-common-14'],[14,'s22-at-14','s22-common-a-tail'],
  ]);
  gate('s22-at-13',[['damir',damir,'s22-common-14'],['other',other,'s22-c91']]);
  gate('s22-at-14',[['damir',damir,'s22-c91'],['other',other,'s22-common-a-tail']]);
  gate('s22-c91-resume',[['damir',damir,'s22-common-a-tail'],['other',other,'s22-common-14']]);
  replies('s22','s22-c91','s23-intro','s22-c90-resume','s22-c91-resume');
  for(const key of ['group','notes']) redirect('s22-stop-'+key,'s22-c90','s23-intro');

  // S23 C90 is two paragraphs into any evening response. C91 is at common
  // paragraph 8, 10 or 11 for Eric, and one paragraph into the reading
  // response for the other three evenings.
  if(get('s23-intro').beats.length!==11) throw new Error('Unexpected S23 opening length');
  const evenings=[['eric',3,'eric'],['nick',4,'nick'],['damir',4,'damir'],['alice',4,'self']];
  gate('s23-c90-resume',evenings.map(([key,length,flagKey])=>{
    const id='s23-evening-'+key;
    split(id,length,null,[[2,'s23-c90',id+'-tail']]);
    return [key,flag('s17-evening-'+flagKey),id+'-tail'];
  }));
  const skip=any(...['nick','damir','self'].map(id=>flag('s17-evening-'+id)));
  const contact=[
    ['kiss',all(flag('s17-evening-eric'),flag('eric-contact-kiss'))],
    ['leave',all(flag('s17-evening-eric'),flag('eric-contact-leave'))],
    ['stay',all(flag('s17-evening-eric'),flag('eric-contact-stay-without-kiss'))],
    ['skip',skip],
  ];
  for(const [key,count] of [['kiss',5],['leave',3],['stay',2]]) {
    if(get('s23-contact-'+key).beats.length!==count) throw new Error('Unexpected S23 contact length '+key);
  }
  split('s23-common-a',12,'s23-open-choice',[
    [8,'s23-at-8','s23-common-after-8'],[10,'s23-at-10','s23-common-after-10'],
    [11,'s23-at-11','s23-common-a-tail'],
  ]);
  const resume=[];
  for(const [i,[offset,tail]] of [[8,'s23-common-after-8'],[10,'s23-common-after-10'],[11,'s23-common-a-tail']].entries()) {
    gate('s23-at-'+offset,contact.map(([key,when],j)=>[key,when,i===j?'s23-c91':tail]));
    resume.push([...contact[i],tail]);
  }
  for(const [key,length,flagId] of [['read',5,'eric-open-read-page'],['trial',4,'eric-open-trial-readers']]) {
    const id='s23-choice-'+key, tail=id+'-tail';
    split(id,length,null,[[1,id+'-pacing',tail]]);
    gate(id+'-pacing',[...contact.slice(0,3).map(([name,when])=>[name,when,tail]),['skip',skip,'s23-c91']]);
    resume.push([key,all(skip,flag(flagId)),tail]);
  }
  gate('s23-c91-resume',resume);
  replies('s23','s23-c91','s23-followup-dispatch','s23-c90-resume','s23-c91-resume');
  for(const key of ['group','notes']) redirect('s23-stop-'+key,'s23-c90','s23-followup-dispatch');
  return [...nodes.values()];
}
