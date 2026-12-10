const byId = id => document.getElementById(id);
const ui = {
 ko:{
 event:'한국 문화 체험의 밤',title:'코리안 나잇',intro:['다섯 부스를 둘러보고,','체험할 때마다 도장을 모아보세요.'],rewardRule:'도장 1개마다 상품 1개를 받을 수 있어요.',
 issue:'도장판 받기',open:'내 도장판 보기',boardTitle:'나의 도장판',boardNote:'부스 이름이나 그림을 누르면 소개를 볼 수 있어요.',
 countLabel:'모은 도장',reward:n=>`모은 도장 ${n}개 · 받을 수 있는 상품 ${n}개. 상품을 받을 때 이 화면을 보여주세요.`,
 afterTitle:'부스 체험이 끝나면',after:'다 함께 즐기는 레크리에이션과 신나는 K-pop 공연이 이어집니다.',
 stamp:'도장 찍기',done:'도장 완료',details:'부스 소개',pinLabel:'스태프 번호',submit:'확인하고 도장 찍기',needsCard:'먼저 도장판을 받아주세요.',
 pin:'스태프 번호를 확인하고 다시 입력해 주세요.',limit:'입력 횟수가 많아요. 잠시 뒤 다시 시도해 주세요.',
 server:'연결에 문제가 있어요. 잠시 뒤 다시 시도해 주세요.',setup:'아직 도장 발급 준비 중이에요.',missing:'도장판을 찾을 수 없어요. 새 도장판을 받아주세요.',
 success:'도장을 찍었어요!',close:'닫기'
 },
 vi:{
 event:'Đêm trải nghiệm văn hóa Hàn Quốc',title:'Đêm Hàn Quốc',intro:['Ghé thăm năm gian hàng,','nhận một dấu sau mỗi trải nghiệm.'],rewardRule:'Mỗi dấu đổi được một phần quà.',
 issue:'Nhận thẻ tích dấu',open:'Xem thẻ của tôi',boardTitle:'Thẻ tích dấu của tôi',boardNote:'Chạm vào tên hoặc hình minh họa để xem giới thiệu.',
 countLabel:'Dấu đã nhận',reward:n=>`${n} dấu · ${n} phần quà. Hãy đưa màn hình này cho nhân viên khi nhận quà.`,
 afterTitle:'Sau khi tham quan các gian hàng',after:'Hãy ở lại để cùng chơi trò chơi tập thể và thưởng thức tiết mục K-pop!',
 stamp:'Đóng dấu',done:'Đã đóng dấu',details:'Giới thiệu',pinLabel:'Mã số nhân viên',submit:'Xác nhận và đóng dấu',needsCard:'Vui lòng nhận thẻ tích dấu trước.',
 pin:'Vui lòng kiểm tra lại mã số nhân viên.',limit:'Bạn đã thử quá nhiều lần. Vui lòng thử lại sau.',
 server:'Không thể kết nối. Vui lòng thử lại sau.',setup:'Tính năng đóng dấu đang được chuẩn bị.',missing:'Không tìm thấy thẻ. Vui lòng nhận thẻ mới.',
 success:'Đã đóng dấu!',close:'Đóng'
 }
};
const rows = [
 ['clothes','서울 옷방','한복 · 포토존','한복을 입고 인생네컷 포토존에서 함께 사진을 찍어요.','Tủ đồ Seoul','Hanbok · Chụp ảnh','Thử mặc hanbok và cùng chụp ảnh bốn khung tại góc chụp ảnh.'],
 ['hangul','한글 키링','한글비즈로 키링 만들기','한글 구슬을 골라 나일론 줄에 꿴 뒤 열쇠고리를 달아요. 내 이름이나 좋아하는 글자로 꾸며 보세요.','Hangul-ring','Làm móc khóa bằng hạt chữ Hàn','Chọn các hạt chữ Hangeul, xâu vào dây nylon rồi gắn vòng móc khóa. Thử xâu tên bạn hoặc những chữ bạn thích nhé!'],
 ['games','얼쑤 놀이터','공기놀이 · 딱지치기','공깃돌을 던져 받는 공기놀이와 종이 딱지를 뒤집는 딱지치기를 해봐요.','Chơi kiểu Hàn','Gonggi · Ddakji','Thử trò tung và bắt viên gonggi, rồi thi lật thẻ giấy với trò ddakji.'],
 ['slime','말랑 공방','슬라임 만들기','슬라임을 조물조물 만지고 꾸며서 나만의 스타일로 완성해봐요.','My Slime, My Style','Làm slime','Nhào nặn và trang trí slime theo phong cách riêng của bạn.'],
 ['cookies','달콤한 붓','쿠키 아이싱','쿠키 위에 아이싱으로 색과 무늬를 더해 나만의 달콤한 작품을 만들어요.','Tiệm Bánh Tô Màu','Trang trí bánh quy','Dùng kem đường tô màu và vẽ họa tiết cho chiếc bánh quy của riêng bạn.']
];
const imageKey = {hangul:'keyring', games:'gonggi-ddakji'};
const picture = key => `<img class="motif" src="/painting-${imageKey[key] ?? key}.webp" alt="" width="288" height="288">`;
const seal = key => `<img class="seal-image" src="/seal-${imageKey[key] ?? key}.webp" alt="" width="208" height="208">`;

let lang = new URLSearchParams(location.search).get('lang') || localStorage.getItem('kn-lang') || 'ko';
if (!Object.hasOwn(ui, lang)) lang = 'ko';
let id = localStorage.getItem('kn-card') || '';
let stamps = [];
let active = null;
let busy = false;
let statusKey = '';
const words = () => ui[lang];
const modal = byId('modal');
const pin = byId('pin');
const setStatus = key => {statusKey = key; byId('status').textContent = words()[key] || '';};
const fields = row => row.slice(lang === 'ko' ? 1 : 4, lang === 'ko' ? 4 : 7);

async function request(path, body) {
 const headers = id ? {Authorization:'Bearer '+id} : {};
 const options = {headers,cache:'no-store'};
 if (body !== undefined) {
  options.method = 'POST';
  headers['Content-Type'] = 'application/json';
  options.body = JSON.stringify(body);
 }
 const res = await fetch('/api/'+path,options);
 const data = await res.json();
 if (!res.ok) throw new Error(data.error);
 return data;
}

function render() {
 const t = words();
 document.documentElement.lang = lang;
 document.title = t.title+' · '+t.boardTitle;
 for (const key of ['rewardRule','boardNote','countLabel','afterTitle','after']) byId(key).textContent = t[key];
 for (const key of ['title','event','boardTitle']) {
  const lettering = document.createElement('img');
  lettering.src = '/brush-' + key + '-' + lang + '.webp';
  lettering.alt = t[key];
  byId(key).replaceChildren(lettering);
 }
 byId('intro').replaceChildren(...t.intro.map(line => {
  const row = document.createElement('span');
  row.textContent = line;
  return row;
 }));
 byId('language').setAttribute('aria-label',lang === 'ko' ? '언어 선택' : 'Chọn ngôn ngữ');
 byId('issue').textContent = id ? t.open : t.issue;
 for(const button of document.querySelectorAll('[data-lang]')) button.setAttribute('aria-pressed',String(button.dataset.lang === lang));
 byId('close').setAttribute('aria-label',t.close);
 byId('count').textContent = stamps.length+' / 5';
 byId('progress').setAttribute('aria-valuenow',stamps.length);
 byId('progress').setAttribute('aria-label',t.countLabel);
 byId('progress').firstElementChild.style.width = stamps.length*20+'%';
 byId('reward').textContent = stamps.length ? t.reward(stamps.length) : t.rewardRule;
 byId('grid').innerHTML = rows.map((row,i)=>{
  const [name,tag]=fields(row);
  const done=stamps.includes(row[0]);
  return `<article class="booth"><button type="button" class="details" data-i="${i}" data-kind="details" aria-label="${name} · ${t.details}">${picture(row[0])}<strong>${name}</strong><small>${tag}</small></button><button type="button" data-i="${i}" data-kind="stamp" class="stamp ${done?'done':''}" aria-label="${name} · ${done?t.done:t.stamp}">${seal(row[0])}<span>${done?t.done:t.stamp}</span></button></article>`;
 }).join('');
 setStatus(statusKey);
}

function openModal(index, kind) {
 active = {index,kind};
 const row = rows[index];
 const [name,,description] = fields(row);
 byId('art').innerHTML = picture(row[0]);
 byId('modalTitle').textContent = name;
 byId('description').textContent = description;
 byId('pinLabel').textContent = words().pinLabel;
 byId('submit').textContent = words().submit;
 const done = stamps.includes(row[0]);
 byId('verification').hidden = kind !== 'stamp' || done || !id;
 byId('feedback').textContent = kind === 'stamp' ? (done ? words().done : !id ? words().needsCard : '') : '';
 pin.value = '';
 if (!modal.open) modal.showModal();
 if (!byId('verification').hidden) pin.focus();
}

document.querySelector('nav').addEventListener('click',event=>{
 const next = event.target.dataset.lang;
 if (!next || busy) return;
 lang = next;
 localStorage.setItem('kn-lang',lang);
 const url = new URL(location.href);
 url.searchParams.set('lang',lang);
 history.replaceState(null,'',url);
 render();
 if (modal.open && active) openModal(active.index,active.kind);
});
byId('issue').addEventListener('click',async ()=>{
 if(id) {byId('passport').scrollIntoView({behavior:'smooth'});return;}
 const button=byId('issue');button.disabled=true;
 byId('heroMsg').textContent='';
 try {
  const data = await request('card',{});
  id=data.id;stamps=data.stamps;
  localStorage.setItem('kn-card',id);
  setStatus('');render();byId('passport').scrollIntoView({behavior:'smooth'});
 } catch(error) {byId('heroMsg').textContent=words()[error.message]||words().server;}
 finally {button.disabled=false;}
});
byId('grid').addEventListener('click',event=>{
 const button=event.target.closest('button[data-i]');
 if(button) openModal(Number(button.dataset.i),button.dataset.kind);
});
byId('close').addEventListener('click',()=>{if(!busy) modal.close();});
modal.addEventListener('cancel',event=>{if(busy)event.preventDefault();});
byId('modalForm').addEventListener('submit',async event=>{
 event.preventDefault();
 if(!active || busy || byId('verification').hidden) return;
 const entered=pin.value.trim();
 pin.value='';
 if(!/^\d{4,12}$/.test(entered)){byId('feedback').textContent=words().pin;pin.focus();return;}
 busy=true;byId('submit').disabled=true;
 byId('feedback').textContent='';
 try {
  const data=await request('stamp',{booth:rows[active.index][0],pin:entered});
  stamps=data.stamps;modal.close();setStatus('success');render();
 } catch(error){byId('feedback').textContent=words()[error.message]||words().server;pin.focus();}
 finally{busy=false;byId('submit').disabled=false;}
});

render();
async function restore() {
 if(!id)return;
 try {
  const data=await request('card');
  if(!busy){stamps=data.stamps;render();}
 } catch(error) {
  if(error.message==='missing'){localStorage.removeItem('kn-card');id='';stamps=[];}
  setStatus(words()[error.message]?error.message:'server');render();
 }
}
restore();
