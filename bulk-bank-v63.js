'use strict';
const bulkTargets={"words":10000,"listen":300,"read":300,"speak":300,"write":200,"chunks":1000};
const bulkLabels={"words":"Từ vựng","listen":"Listening","read":"Reading","speak":"Speaking","write":"Writing","chunks":"Cụm phản xạ"};
function bulkState(){let v=v6();return v.bulk63||(v.bulk63={chunks:[],sources:{}})}
function bulkKey(s){return String(s).normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ')}
function bulkCounts(){let c=comprehensionAll(),t=v6OutTasks();return {words:allWords().length,listen:c.filter(x=>x.k==='listen').length,read:c.filter(x=>x.k==='read').length,speak:t.filter(x=>x[0]==='speak').length,write:t.filter(x=>x[0]==='write').length,chunks:v6Data.chunks.length}}
function bulkLevel(x){return ['A1','A2','B1','B2','C1','C2'].includes(x)}
function bulkString(x,max=3000){return typeof x==='string'&&x.trim().length>0&&x.length<=max}
function bulkAdd(kind,rows,source){
 if(!Object.hasOwn(bulkTargets,kind)||!Array.isArray(rows))throw Error('Sai cấu trúc bộ dữ liệu.');
 let b=bulkState(),v=v6(),counts=bulkCounts(),added=0,rejected=0,limit=Math.max(0,bulkTargets[kind]-counts[kind]),seen;
 if(kind==='words')seen=new Set(allWords().map(wordId));
 else if(kind==='chunks')seen=new Set(v6Data.chunks.map(x=>bulkKey(x[2])));
 else if(kind==='listen'||kind==='read')seen=new Set(comprehensionAll().map(x=>bulkKey(x.text)));
 else seen=new Set(v6OutTasks().filter(x=>x[0]===kind).map(x=>bulkKey(x[3])));
 for(let x of rows){
   if(added>=limit)break;
   try{
    if(!x||typeof x!=='object'||!bulkLevel(x.level))throw Error();
    let key;
    if(kind==='words'){
      if(!bulkString(x.word,120)||!bulkString(x.ipa,150)||!/^\/[^/\n]+\/$/.test(x.ipa)||!bulkString(x.meaning,500)||!bulkString(x.example,600)||!bulkString(x.topic,100)||!Array.isArray(x.senses)||!x.senses.length||x.senses.length>8||x.senses.some(q=>!Array.isArray(q)||q.length!==3||q.some(z=>!bulkString(z,600))))throw Error();
      key=wordId([x.word]);if(seen.has(key))throw Error();
      state.custom.push([x.word.trim(),x.ipa,x.meaning,x.example]);v.senses[key]=x.senses;v.wordTopics=v.wordTopics||{};v.wordTopics[key]=x.level+' · '+x.topic;
    }else if(kind==='chunks'){
      if(!bulkString(x.english,500)||!bulkString(x.vietnamese,600)||!bulkString(x.topic,100)||!bulkString(x.groups,600)||bulkKey(x.groups.replace(/\s*\/\s*/g,' '))!==bulkKey(x.english))throw Error();
      key=bulkKey(x.english);if(seen.has(key))throw Error();
      b.chunks.push([x.level,x.topic,x.english,x.vietnamese,x.groups]);
    }else if(kind==='listen'||kind==='read'){
      let minimum={A1:50,A2:90,B1:140,B2:220,C1:320,C2:450}[x.level];
      if(!bulkString(x.title,200)||!bulkString(x.text,15000)||x.text.trim().split(/\s+/).length<minimum||!Array.isArray(x.questions)||x.questions.length<5||x.questions.length>15||x.questions.some(q=>!Array.isArray(q)||q.length!==6||q.some(z=>typeof z!=='string'||z.length>1500)||!['mc','fill','tf'].includes(q[0])||!q[1].trim()||!q[2].trim()||!q[5].trim()||(q[0]==='mc'&&(new Set(q.slice(2,5).map(bulkKey)).size!==3||q.slice(2,5).some(z=>!z.trim())))||(q[0]==='tf'&&!['True','False','Not Given'].includes(q[2]))))throw Error();
      key=bulkKey(x.text);if(seen.has(key)||new Set(x.questions.map(q=>bulkKey(q[1]))).size!==x.questions.length)throw Error();
      let id='bulk63-'+crypto.randomUUID();comprehensionState().generated.push({id,k:kind,level:x.level,title:x.title,text:x.text,questions:x.questions,source});b.sources[id]=source;
    }else{
      if(!bulkString(x.title,200)||!bulkString(x.prompt,4000)||x.prompt.trim().split(/\s+/).length<8||!bulkString(x.duration,100))throw Error();
      key=bulkKey(x.prompt);if(seen.has(key))throw Error();
      v.extra.push([kind,x.level,x.title,x.prompt,x.duration]);
    }
    seen.add(key);added++;
   }catch(e){rejected++}
 }
 b.last={kind,source,added,rejected,at:new Date().toISOString()};save();return {added,rejected};
}
function bulkSquadRows(data){
 if(!data||!Array.isArray(data.data))throw Error('Không đúng định dạng SQuAD v1.1.');
 let rows=[];
 for(let article of data.data){
  if(!Array.isArray(article.paragraphs)||!bulkString(article.title,200))continue;
  for(let p of article.paragraphs){
   if(!bulkString(p.context,15000)||!Array.isArray(p.qas))continue;
   let n=p.context.trim().split(/\s+/).length;if(n<140)continue;
   let qs=[],seen=new Set();
   for(let q of p.qas){
    if(!bulkString(q.question,500)||seen.has(bulkKey(q.question))||!Array.isArray(q.answers))continue;
    let answers=[...new Set(q.answers.filter(a=>bulkString(a.text,180)&&Number.isInteger(a.answer_start)&&a.answer_start>=0&&p.context.slice(a.answer_start,a.answer_start+a.text.length)===a.text&&!a.text.includes('|')).map(a=>a.text))];
    if(!answers.length)continue;
    seen.add(bulkKey(q.question));qs.push(['fill',q.question+' (Trích cụm từ nguyên văn từ bài)',answers.join('|'),'','','Đáp án trích trực tiếp từ đoạn: '+answers[0]]);
   }
   if(qs.length>=5)rows.push({level:n>=320?'C1':n>=220?'B2':'B1',title:'SQuAD · '+article.title.replace(/_/g,' ')+' · '+(rows.length+1),text:p.context,questions:qs.slice(0,8)});
  }
 }
 return rows;
}
async function bulkImportSquad(file){
 let el=$('#bulkStatus'),owner=state;el.textContent='Đang đọc dữ liệu SQuAD…';
 try{
  let d;if(file){if(file.size>60*1024*1024)throw Error('Tệp quá lớn. Dùng dev-v1.1.json.');d=JSON.parse(await file.text())}else{let res=await fetch('https://rajpurkar.github.io/SQuAD-explorer/dataset/dev-v1.1.json',{credentials:'omit'});if(!res.ok)throw Error('HTTP '+res.status);d=await res.json()}
  if(state!==owner)return;
  let rows=bulkSquadRows(d),result=bulkAdd('read',rows,'SQuAD v1.1 (Rajpurkar et al., 2016), Wikipedia contributors; CC BY-SA 4.0; adapted for extractive answer practice.');render();let e=$('#bulkStatus');if(e)e.textContent='Đã nhập '+result.added+' bài đọc; '+result.rejected+' mục trùng/không đạt. Mức độ chỉ ước tính theo độ dài, không phải CEFR đã thẩm định.';
 }catch(e){if(el.isConnected)el.textContent='Không nhập được: '+e.message+'. Bạn có thể tải tệp JSON từ nguồn chính thức rồi chọn tệp bên dưới.'}
}
async function bulkImportPack(file){
 let el=$('#bulkStatus'),owner=state;if(!file)return;
 try{if(file.size>25*1024*1024)throw Error('Tệp quá lớn, chia nhỏ.');let j=JSON.parse(await file.text());if(!Object.hasOwn(bulkTargets,j.kind)||!bulkString(j.source,500)||!Array.isArray(j.rows))throw Error('Tệp cần kind, source, rows.');if(state!==owner)return;let r=bulkAdd(j.kind,j.rows,j.source);render();$('#bulkStatus').textContent='Đã nhập '+r.added+' mục; bỏ qua '+r.rejected+' mục.'}catch(e){if(el.isConnected)el.textContent=e.message}
}
function bulkSchema(k){return k==='words'?'{"level":"B1","topic":"Work","word":"...","ipa":"/.../","meaning":"nghĩa tiếng Việt","example":"English sentence","senses":[["part of speech","nghĩa","example"]]}':k==='chunks'?'{"level":"B1","topic":"Work","english":"English sentence","vietnamese":"Bản dịch","groups":"English / sentence"}':k==='listen'||k==='read'?'{"level":"B2","title":"...","text":"Original passage","questions":[["mc","question","correct","wrong 1","wrong 2","evidence"],["fill","question","answer|alternative","","","evidence"]]}':'{"level":"B2","title":"...","prompt":"Detailed English task instructions with constraints and context","duration":"2 minutes or 250 words"}'}
async function bulkGenerate(){
 let el=$('#bulkStatus'),owner=state,k=$('#bulkKind').value,level=$('#bulkLevel').value,topic=$('#bulkTopic').value.trim()||'everyday and academic English',btn=$('#bulkGenerateButton');
 if(!aiKey){el.textContent='Cần kết nối Gemini để tạo nội dung. Nhập bộ dữ liệu mở không cần AI.';return}
 let missing=bulkTargets[k]-bulkCounts()[k];if(missing<=0){el.textContent='Đã đạt số lượng mục tiêu.';return}
 let n=Math.min(missing,k==='words'||k==='chunks'?15:k==='read'||k==='listen'?2:8);btn.disabled=true;el.textContent='Đang tạo '+n+' mục…';
 try{
  let prompt='Create '+n+' distinct original English learning items for Vietnamese adults. Kind '+k+', CEFR '+level+', topic '+JSON.stringify(topic)+'. Return only JSON array matching schema '+bulkSchema(k)+'. Each item must be self-contained, non-repetitive and pedagogically useful. For comprehension provide 5-8 distinct evidence-based questions per passage; minimum words A1 50 A2 90 B1 140 B2 220 C1 320 C2 450. For listening use natural dialogue or spoken monologue. For writing and speaking provide explicit real-life context, deliverable and constraints. For chunks groups must reproduce the sentence exactly with slash boundaries. For vocabulary give natural examples and distinct common senses, British IPA. Do not reproduce copyrighted tests or invent factual citations.';
  let j=v6JSON(await aiText(prompt));if(!Array.isArray(j))throw Error('AI không trả đúng JSON.');
  if(state!==owner)return;let r=bulkAdd(k,j.slice(0,n),'Gemini generated · chưa thẩm định độc lập');render();$('#bulkStatus').textContent='Đã lưu '+r.added+' mục; bỏ qua '+r.rejected+' mục trùng hoặc không hợp lệ. AI có thể sai về nội dung.';
 }catch(e){if(el.isConnected)el.textContent=e.message}finally{if(btn.isConnected)btn.disabled=false}
}
function bulkUI(){
 let counts=bulkCounts(),last=bulkState().last;
 return `<div class="panel"><div class="eyebrow">KNOWLEDGE BANK · TARGET TRACKER</div><h2>Tiến độ kho kiến thức thực tế</h2><p>Chỉ đếm nội dung đã có hoặc đã nhập vào tài khoản này; không đếm nội dung dự kiến. Số lượng không đồng nghĩa với chất lượng học thuật.</p>${Object.entries(bulkTargets).map(([k,t])=>`<div class="v6-sense"><b>${bulkLabels[k]} · ${counts[k].toLocaleString('vi-VN')}/${t.toLocaleString('vi-VN')}</b><div class="track"><div class="fill" style="width:${Math.min(100,counts[k]/t*100)}%"></div></div><small>${(counts[k]/t*100).toFixed(1)}% · còn ${Math.max(0,t-counts[k])}</small></div>`).join('')}</div><div class="panel"><h2>Nhập kho bài đọc mở SQuAD</h2><p>Bài đọc trích từ Wikipedia, câu hỏi do người đóng góp xây dựng. Chỉ chọn đoạn đủ dài, có ít nhất 5 câu hỏi có đáp án kiểm chứng bằng vị trí trong đoạn. Phân loại B1–C1 sơ bộ theo độ dài; không phải đề IELTS hoặc cấp độ CEFR chính thức.</p><button onclick="bulkImportSquad()">Nhập bài đọc từ SQuAD</button><p><a href="https://rajpurkar.github.io/SQuAD-explorer/dataset/dev-v1.1.json" target="_blank" rel="noopener noreferrer">Tệp nguồn JSON</a> · <a href="https://rajpurkar.github.io/SQuAD-explorer/" target="_blank" rel="noopener noreferrer">Nguồn và giấy phép</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a></p><label>Hoặc chọn tệp JSON đã tải<input type="file" accept=".json,application/json" onchange="bulkImportSquad(this.files[0])"></label><p class="muted">SQuAD (Rajpurkar, Zhang, Lopyrev, Liang, 2016), các tác giả Wikipedia. Nội dung chuyển đổi thành bài điền cụm từ, giữ giấy phép CC BY-SA 4.0.</p></div><div class="panel"><h2>Mở rộng theo chủ đề</h2><p>AI tạo theo lô nhỏ, kiểm tra cấu trúc, lọc trùng và lưu bài hợp lệ. Không tự chạy hàng nghìn lượt hoặc tiêu quota khi chưa yêu cầu.</p><label>Kho nội dung<select id="bulkKind">${Object.entries(bulkLabels).map(([k,t])=>`<option value="${k}">${t}</option>`).join('')}</select></label><label>Cấp độ<select id="bulkLevel">${['A1','A2','B1','B2','C1','C2'].map(l=>`<option ${v6().level===l?'selected':''}>${l}</option>`).join('')}</select></label><label>Chủ đề<input id="bulkTopic" placeholder="Travel, IELTS, work, science…"></label><button id="bulkGenerateButton" onclick="bulkGenerate()">Tạo một lô</button><p id="bulkStatus" role="status">${last?'Lần cuối: '+last.added+' mục, '+last.rejected+' bỏ qua.':''}</p><details><summary>Nhập bộ tài liệu JSON của riêng bạn</summary><p>Chỉ nhập nội dung bạn có quyền sử dụng. Tệp gồm kind, source, rows. Mỗi row có cấu trúc sau:</p>${Object.keys(bulkTargets).map(k=>`<p><b>${k}</b></p><pre style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(bulkSchema(k))}</pre>`).join('')}<label>Chọn bộ JSON<input type="file" accept=".json,application/json" onchange="bulkImportPack(this.files[0])"></label></details><p class="muted">Nội dung nhập được lưu theo cơ chế tài khoản hiện tại, không tự đồng bộ thiết bị. Kiểm tra dung lượng trình duyệt trước khi nhập bộ lớn.</p></div>`
}