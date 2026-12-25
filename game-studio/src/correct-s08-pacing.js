// Keep the S07 response after S08's first authored paragraph. The
// breakfast callback itself is not counted by the original reader.
export function correctS08Pacing(scenes, text) {
  const nodes=new Map(scenes.map(node=>[node.id,node]));
  const get=id=>{
    const node=nodes.get(id);
    if (!node) throw new Error('Missing S08 pacing node '+id);
    return node;
  };
  const put=node=>{
    if(nodes.has(node.id)) throw new Error('Duplicate S08 pacing node '+node.id);
    nodes.set(node.id,node);
  };
  const redirect=(id,from,to)=>{
    const node=get(id);
    if(node.nextSceneId!==from) throw new Error('Unexpected S08 transition '+id);
    nodes.set(id,{...node,nextSceneId:to});
  };
  const intro=get('s08-intro'), echo=get('s08-s07-c90-echo-route');
  const weather=get('s08-weather-damir'), common=get('s08-common');
  if(intro.nextSceneId || intro.beats.length!==2 || intro.beats[0].type!=='dialogue' ||
     intro.beats[1].id!=='s08-weather-dispatch' || weather.beats.length!==2 ||
     weather.beats.some(b=>b.type!=='dialogue') || common.nextSceneId ||
     common.beats.length!==91 || common.beats.at(-1).id!=='s08-damir-care-choice' ||
     common.beats.slice(0,-1).some(b=>b.type!=='dialogue')) {
    throw new Error('Unexpected S08 canonical scene');
  }
  const route=echo.beats[0];
  if(route.id!=='s08-s07-c90-echo-dispatch' ||
     !route.choices.some(o=>o.id==='legacy'&&o.targetSceneId==='s08-intro')) {
    throw new Error('Unexpected S08 legacy echo route');
  }
  nodes.set(intro.id,{...intro,beats:intro.beats.slice(0,1),nextSceneId:echo.id});
  put({id:'s08-weather',beats:intro.beats.slice(1)});
  nodes.set(echo.id,{...echo,beats:[{...route,choices:route.choices.map(o=>
    o.id==='legacy'?{...o,targetSceneId:'s08-weather'}:o)}]});
  for(const a of ['a','b']) redirect('s08-s07-c90-echo-'+a,'s08-intro','s08-weather');
  for(const id of ['s07-eric-favorite','s07-eric-music']) redirect(id,echo.id,intro.id);

  const damir={flag:'weather-choice-damir'};
  const other={any:[{flag:'weather-choice-nick'},{flag:'weather-choice-erik'}]};
  const gate=(id,damirTarget,otherTarget)=>put({id,beats:[{id:id+'-choice',type:'choice',
    choices:[
      {id:'damir',label:text('Продолжить'),when:damir,targetSceneId:damirTarget},
      {id:'other',label:text('Продолжить'),when:other,targetSceneId:otherTarget},
    ],
  }]});
  // 3 opening paragraphs on Damir weather and 1 on other routes.
  // Choice windows are common paragraphs 29–30 and 61–62.
  nodes.set(common.id,{...common,beats:common.beats.slice(0,28),nextSceneId:'s08-pacing-at-28'});
  put({id:'s08-common-29-30',beats:common.beats.slice(28,30),nextSceneId:'s08-pacing-at-30'});
  put({id:'s08-common-middle',beats:common.beats.slice(30,60),nextSceneId:'s08-pacing-at-60'});
  put({id:'s08-common-61-62',beats:common.beats.slice(60,62),nextSceneId:'s08-pacing-at-62'});
  put({id:'s08-common-tail',beats:common.beats.slice(62)});
  gate('s08-pacing-at-28','s08-c90','s08-common-29-30');
  gate('s08-pacing-at-30','s08-common-middle','s08-c90');
  gate('s08-c90-resume','s08-common-29-30','s08-common-middle');
  gate('s08-pacing-at-60','s08-c91','s08-common-61-62');
  gate('s08-pacing-at-62','s08-common-tail','s08-c91');
  gate('s08-c91-resume','s08-common-61-62','s08-common-tail');
  for(const a of ['a','b']) {
    redirect('s08-c90-answer-'+a,'s08-c91','s08-c90-resume');
    redirect('s08-c91-answer-'+a,'s66-intro','s08-c91-resume');
  }
  for(const id of ['s08-warm','s08-neutral','s08-personal']) redirect(id,'s08-c90','s66-intro');
  return [...nodes.values()];
}
