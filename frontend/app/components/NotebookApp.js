"use client";

import { useEffect } from "react";
import { marked } from "marked";
import TurndownService from "turndown";

const MARKUP = "<div class=\"wrap\">\n    <div class=\"topbar\">\n      <div>\n        <h1>NoteBook</h1>\n        <div class=\"muted\">Workspace \u2192 Notebook \u2192 Page | Rich text / Markdown | T\u00ecm ki\u1ebfm | Th\u00f9ng r\u00e1c</div>\n      </div>\n      <div class=\"row\">\n        <button id=\"themeBtn\">\ud83c\udf19 Dark</button>\n        <button id=\"logoutBtn\" class=\"hidden\">\u0110\u0103ng xu\u1ea5t</button>\n      </div>\n    </div>\n\n    <div id=\"authView\" class=\"card auth\">\n      <h2 id=\"authTitle\">\u0110\u0103ng nh\u1eadp</h2>\n      <div id=\"signupNameWrap\" class=\"hidden\"><label>T\u00ean</label><input id=\"nameInput\" class=\"full\" placeholder=\"T\u00ean c\u1ee7a b\u1ea1n\" /></div>\n      <label>Email</label><input id=\"emailInput\" class=\"full\" type=\"email\" placeholder=\"you@example.com\" />\n      <label>M\u1eadt kh\u1ea9u</label><input id=\"passwordInput\" class=\"full\" type=\"password\" placeholder=\"T\u1ed1i thi\u1ec3u 8 k\u00fd t\u1ef1, c\u00f3 ch\u1eef v\u00e0 s\u1ed1\" />\n      <div class=\"row\" style=\"margin-top:14px;\"><button id=\"authSubmitBtn\" class=\"primary\">\u0110\u0103ng nh\u1eadp</button><button id=\"authToggleBtn\">T\u1ea1o t\u00e0i kho\u1ea3n</button></div>\n      <div id=\"authMsg\" class=\"error\"></div>\n      <p class=\"muted\" style=\"margin-top:14px;\">API: <code id=\"apiBaseLabel\"></code></p>\n    </div>\n\n    <div id=\"appView\" class=\"layout hidden\">\n      <div class=\"card sidebar\">\n        <div class=\"section-title\">Workspace</div>\n        <div class=\"row\" style=\"margin-bottom:8px;\">\n          <select id=\"workspaceSelect\" class=\"full\"></select>\n        </div>\n        <div class=\"row\" style=\"margin-bottom:8px;\">\n          <button id=\"newWorkspaceBtn\">+ Workspace</button>\n        </div>\n\n        <div class=\"section-title\">Notebook (ch\u1ee7 \u0111\u1ec1)</div>\n        <div class=\"row\" style=\"margin-bottom:8px;\">\n          <select id=\"notebookSelect\" class=\"full\"></select>\n        </div>\n        <div class=\"row wrapline\" style=\"margin-bottom:8px;\">\n          <button id=\"diagramBtn\">S\u01a1 \u0111\u1ed3</button>\n        </div>\n\n        <div class=\"section-title\">Pages / Ghi ch\u00fa</div>\n        <div class=\"row\" style=\"margin-bottom:8px;\"><input id=\"searchInput\" class=\"full\" placeholder=\"T\u00ecm theo ti\u00eau \u0111\u1ec1/n\u1ed9i dung...\" /></div>\n        <div class=\"row wrapline\" style=\"margin-bottom:8px;\">\n          <button id=\"refreshBtn\">L\u00e0m m\u1edbi</button>\n          <button id=\"trashToggleBtn\">Th\u00f9ng r\u00e1c</button>\n        </div>\n        <div class=\"section-title\" id=\"listTitle\">Pages</div>\n        <div id=\"notesList\" class=\"list\"></div>\n        <div class=\"pagination\">\n          <div class=\"row\"><button id=\"prevPageBtn\">\u2190 Tr\u01b0\u1edbc</button><button id=\"nextPageBtn\">Sau \u2192</button></div>\n          <div class=\"pages\" id=\"pageInfo\">Trang 1/1</div>\n        </div>\n      </div>\n\n      <div class=\"card editor\">\n        <div id=\"diagramWrap\" class=\"hidden\" style=\"margin-bottom:12px;\">\n          <div class=\"row\" style=\"justify-content:space-between; margin-bottom:8px;\">\n            <div>\n              <h3 style=\"margin:0;\">S\u01a1 \u0111\u1ed3 Notebook</h3>\n              <div class=\"muted\">B\u1ea5m node Page \u0111\u1ec3 so\u1ea1n th\u1ea3o. B\u1ea5m n\u00fat +/\u2212 \u0111\u1ec3 m\u1edf r\u1ed9ng/thu g\u1ecdn. Nh\u1ea5n \u0111\u00fap (2 l\u1ea7n) v\u00e0o node \u0111\u1ec3 m\u1edf menu (th\u00eam/s\u1eeda/\u0111\u1ed5i m\u00e0u/x\u00f3a).</div>\n            </div>\n            <button id=\"closeDiagramBtn\">\u0110\u00f3ng</button>\n          </div>\n          <div class=\"row wrapline\" style=\"margin-bottom:8px;\">\n            <button id=\"addNodeBtn\" class=\"primary\">+ Th\u00eam node</button>\n            <button id=\"renameNodeBtn\">S\u1eeda t\u00ean</button>\n            <button id=\"colorNodeBtn\">\u0110\u1ed5i m\u00e0u</button>\n            <button id=\"deleteNodeBtn\" class=\"danger\">X\u00f3a node</button>\n            <span class=\"muted\" id=\"diagramSelectedLabel\">Ch\u01b0a ch\u1ecdn node</span>\n          </div>\n          <div id=\"diagramCanvas\" style=\"width:100%; overflow:auto; border:1px solid var(--line); border-radius:8px; background:var(--panel); min-height:320px; position:relative;\"></div>\n          <div id=\"nodeMenu\" class=\"hidden\" style=\"position:fixed; z-index:9999; min-width:170px; background:var(--panel); border:1px solid var(--line); border-radius:10px; box-shadow:0 8px 24px rgba(0,0,0,.18); padding:6px;\">\n            <div style=\"display:flex; align-items:center; justify-content:space-between; gap:8px; padding:6px 8px; border-bottom:1px solid var(--line); margin-bottom:4px;\">\n              <div id=\"nodeMenuTitle\" class=\"muted\" style=\"font-size:12px;\">Node</div>\n              <button id=\"nodeMenuClose\" style=\"padding:2px 8px; line-height:1;\">×</button>\n            </div>\n            <button id=\"nodeMenuEdit\" style=\"width:100%; text-align:left; margin:2px 0;\">So\u1ea1n th\u1ea3o</button>\n            <button id=\"nodeMenuAdd\" style=\"width:100%; text-align:left; margin:2px 0;\">+ Th\u00eam node con</button>\n            <button id=\"nodeMenuRename\" style=\"width:100%; text-align:left; margin:2px 0;\">Sửa tên</button>\n            <button id=\"nodeMenuColor\" style=\"width:100%; text-align:left; margin:2px 0;\">Đổi màu</button>\n            <button id=\"nodeMenuDelete\" class=\"danger\" style=\"width:100%; text-align:left; margin:2px 0;\">Xóa node</button>\n          </div>\n        </div>\n        <div id=\"emptyState\" class=\"muted hidden\">B\u1ea5m v\u00e0o node Page tr\u00ean s\u01a1 \u0111\u1ed3 \u0111\u1ec3 m\u1edf tr\u00ecnh so\u1ea1n th\u1ea3o.</div>\n        <div id=\"editorWrap\" class=\"hidden\">\n          <div class=\"row\" style=\"justify-content:space-between; margin-bottom:8px;\"><div class=\"muted\">So\u1ea1n th\u1ea3o node</div><button id=\"closeEditorBtn\">\u0110\u00f3ng</button></div>\n          <div class=\"toolbar\">\n            <div class=\"row wrapline\">\n              <button id=\"pinBtn\" class=\"warn\">Ghim</button>\n              <button id=\"deleteBtn\" class=\"danger\">X\u00f3a</button>\n              <button id=\"restoreBtn\" class=\"hidden\">Kh\u00f4i ph\u1ee5c</button>\n              <button id=\"permanentDeleteBtn\" class=\"danger hidden\">X\u00f3a v\u0129nh vi\u1ec5n</button>\n            </div>\n            <div class=\"row wrapline\">\n              <label class=\"muted\" style=\"margin:0;\">Ch\u1ebf \u0111\u1ed9:</label>\n              <select id=\"modeSelect\"><option value=\"html\">Rich Text</option><option value=\"markdown\">Markdown</option></select>\n              <div class=\"status\" id=\"saveStatus\">Ch\u01b0a c\u00f3 thay \u0111\u1ed5i</div>\n            </div>\n          </div>\n          <label>Ti\u00eau \u0111\u1ec1</label>\n          <input id=\"titleInput\" class=\"full\" placeholder=\"Ti\u00eau \u0111\u1ec1 page...\" />\n          <label>Ch\u1ee7 \u0111\u1ec1 / ph\u1ee5 \u0111\u1ec1</label>\n          <input id=\"topicInput\" class=\"full\" placeholder=\"Ch\u1ee7 \u0111\u1ec1 page...\" />\n\n          <div id=\"richBlock\">\n            <label>N\u1ed9i dung (Rich Text)</label>\n            <div class=\"rte-toolbar rte-toolbar-compact\" id=\"rteToolbar\">\n              <div class=\"tool-menu\">\n                <button type=\"button\" class=\"tool-main\" data-menu=\"textMenu\">Ch\u1eef \u25be</button>\n                <div class=\"tool-panel hidden\" id=\"textMenu\">\n                  <select id=\"headingSelect\" title=\"C\u1ee1 ch\u1eef / ti\u00eau \u0111\u1ec1\">\n                    <option value=\"P\">B\u00ecnh th\u01b0\u1eddng</option><option value=\"H1\">Ti\u00eau \u0111\u1ec1 1</option><option value=\"H2\">Ti\u00eau \u0111\u1ec1 2</option><option value=\"H3\">Ti\u00eau \u0111\u1ec1 3</option>\n                  </select>\n                  <button type=\"button\" data-cmd=\"bold\" title=\"In \u0111\u1eadm\"><b>B</b></button>\n                  <button type=\"button\" data-cmd=\"italic\" title=\"In nghi\u00eang\"><i>I</i></button>\n                  <button type=\"button\" data-cmd=\"underline\" title=\"G\u1ea1ch ch\u00e2n\"><u>U</u></button>\n                  <button type=\"button\" data-cmd=\"justifyLeft\" title=\"C\u0103n tr\u00e1i\">\u2b05</button>\n                  <button type=\"button\" data-cmd=\"justifyCenter\" title=\"C\u0103n gi\u1eefa\">\u2194</button>\n                  <button type=\"button\" data-cmd=\"justifyRight\" title=\"C\u0103n ph\u1ea3i\">\u27a1</button>\n                  <span id=\"colorButtons\" class=\"row\" style=\"gap:4px;\"></span>\n                </div>\n              </div>\n              <div class=\"tool-menu\">\n                <button type=\"button\" class=\"tool-main\" data-menu=\"listMenu\">List \u25be</button>\n                <div class=\"tool-panel hidden\" id=\"listMenu\">\n                  <button type=\"button\" data-cmd=\"insertOrderedList\" title=\"Danh s\u00e1ch s\u1ed1\">1. S\u1ed1</button>\n                  <button type=\"button\" data-cmd=\"insertUnorderedList\" title=\"Danh s\u00e1ch ch\u1ea5m\">\u2022 Ch\u1ea5m</button>\n                  <button type=\"button\" id=\"insertDashListBtn\" title=\"Danh s\u00e1ch g\u1ea1ch \u0111\u1ea7u d\u00f2ng\">- G\u1ea1ch</button>\n                  <button type=\"button\" id=\"insertChecklistBtn\" title=\"Danh s\u00e1ch \u00f4 t\u00edch\">\u2611 T\u00edch</button>\n                </div>\n              </div>\n              <div class=\"tool-menu\">\n                <button type=\"button\" class=\"tool-main\" data-menu=\"tableMenu\">B\u1ea3ng \u25be</button>\n                <div class=\"tool-panel hidden\" id=\"tableMenu\">\n                  <button type=\"button\" id=\"insertTableBtn\" title=\"T\u1ea1o b\u1ea3ng\">+ B\u1ea3ng</button>\n                  <button type=\"button\" id=\"addRowBtn\" title=\"Th\u00eam h\u00e0ng\">+ H\u00e0ng</button>\n                  <button type=\"button\" id=\"addColBtn\" title=\"Th\u00eam c\u1ed9t\">+ C\u1ed9t</button>\n                  <button type=\"button\" id=\"delRowBtn\" title=\"X\u00f3a h\u00e0ng\">- H\u00e0ng</button>\n                  <button type=\"button\" id=\"delColBtn\" title=\"X\u00f3a c\u1ed9t\">- C\u1ed9t</button>\n                  <button type=\"button\" id=\"delTableBtn\" title=\"X\u00f3a b\u1ea3ng\">X\u00f3a b\u1ea3ng</button>\n                </div>\n              </div>\n            </div>\n            <div id=\"editor\" contenteditable=\"true\" data-placeholder=\"Vi\u1ebft n\u1ed9i dung... (t\u1ef1 \u0111\u1ed9ng l\u01b0u)\"></div>\n          </div>\n\n          <div id=\"markdownBlock\" class=\"hidden\">\n            <label>N\u1ed9i dung (Markdown)</label>\n            <textarea id=\"markdownInput\" class=\"full\" placeholder=\"# Ti\u00eau \u0111\u1ec1\\n\\nVi\u1ebft markdown...\"></textarea>\n            <label>Preview</label>\n            <div id=\"markdownPreview\" class=\"muted\"></div>\n          </div>\n\n          <div class=\"muted\" id=\"noteMeta\" style=\"margin-top:8px;\"></div>\n        </div>\n        <div id=\"appMsg\" class=\"error\"></div>\n      </div>\n    </div>\n  </div>";

export default function NotebookApp() {
  useEffect(() => {
    if (window.__notebookAppInitialized) return;
    window.__notebookAppInitialized = true;










const API_BASE = localStorage.getItem('API_BASE') || process.env.NEXT_PUBLIC_API_URL || ((location.hostname === 'localhost' || location.hostname === '127.0.0.1') && location.port !== '3000' ? 'http://localhost:3000/v1/api' : (location.origin.startsWith('http') ? (location.origin + '/v1/api') : 'http://localhost:3000/v1/api'));
const state = { mode:'login', tokens:null, user:null, workspaces:[], notebooks:[], notes:[], trash:[], showTrash:false, selectedId:null, saveTimer:null, saving:false, pendingSave:false, page:1, totalPages:1, total:0, limit:10, loadingEditor:false, workspaceId:'', notebookId:'', expandedNotebooks:{}, collapsedPages:{}, notebookPages:{}, workspacePages:[], selectedDiagramNode:null, diagramNote:null };
const $ = (id)=>document.getElementById(id);
$('apiBaseLabel').textContent = API_BASE;
const turndown = new TurndownService({headingStyle:'atx'});

function setTheme(dark){ document.body.classList.toggle('dark', dark); localStorage.setItem('theme', dark?'dark':'light'); $('themeBtn').textContent = dark ? '☀️ Light' : '🌙 Dark'; }
setTheme(localStorage.getItem('theme') === 'dark');
$('themeBtn').onclick = () => setTheme(!document.body.classList.contains('dark'));

// Colors
const COLORS = [
  {name:'Đen', value:'#111827'},{name:'Đỏ', value:'#dc2626'},{name:'Cam', value:'#ea580c'},{name:'Vàng', value:'#ca8a04'},{name:'Xanh lá', value:'#16a34a'},{name:'Xanh dương', value:'#2563eb'},{name:'Tím', value:'#7c3aed'},
];
const colorWrap = $('colorButtons');
COLORS.forEach(c=>{ const b=document.createElement('button'); b.type='button'; b.className='color-btn'; b.title=c.name; b.style.background=c.value; b.onclick=()=>{ document.execCommand('foreColor', false, c.value); $('editor').focus(); scheduleSave(); }; colorWrap.appendChild(b); });
function exec(cmd, value=null){ document.execCommand(cmd,false,value); $('editor').focus(); }

// Toolbar menu toggles
document.querySelectorAll('.tool-main').forEach(btn=>{
  btn.addEventListener('click', (e)=>{
    e.preventDefault();
    const id = btn.dataset.menu;
    const panel = document.getElementById(id);
    const willOpen = panel.classList.contains('hidden');
    document.querySelectorAll('.tool-panel').forEach(p=>p.classList.add('hidden'));
    if(willOpen) panel.classList.remove('hidden');
  });
});
document.addEventListener('click', (e)=>{
  if(e.target.closest('.tool-menu')) return;
  document.querySelectorAll('.tool-panel').forEach(p=>p.classList.add('hidden'));
});
$('rteToolbar').addEventListener('click',(e)=>{ const btn=e.target.closest('button[data-cmd]'); if(!btn) return; exec(btn.dataset.cmd); scheduleSave(); });
$('headingSelect').addEventListener('change',(e)=>{ const v=e.target.value; exec('formatBlock', v==='P'?'P':v); scheduleSave(); });
$('insertTableBtn').onclick = ()=>{ if(state.showTrash) return; const cols=Math.min(Math.max(parseInt(prompt('Số cột (1-6):','2'),10)||2,1),6); const rows=Math.min(Math.max(parseInt(prompt('Số hàng (1-10):','2'),10)||2,1),10); let html='<table class="note-table"><tbody>'; for(let r=0;r<rows;r++){ html+='<tr>'; for(let c=0;c<cols;c++){ html+=`<td>${r===0?`Cột ${c+1}`:'&nbsp;'}</td>`;} html+='</tr>'; } html+='</tbody></table><p><br></p>'; exec('insertHTML', html); scheduleSave(); };

function getCurrentTableCell(){
  const sel = window.getSelection();
  if(!sel || sel.rangeCount===0) return null;
  let node = sel.anchorNode;
  if(node && node.nodeType===3) node = node.parentNode;
  const cell = node && node.closest ? node.closest('td,th') : null;
  const table = node && node.closest ? node.closest('table') : null;
  if(!cell || !table || !$('editor').contains(table)) return null;
  return {cell, table, row: cell.parentElement};
}
function ensureInTable(){ const ctx=getCurrentTableCell(); if(!ctx){ setAppMsg('Đặt con trỏ vào trong bảng trước.'); return null; } setAppMsg(''); return ctx; }
$('addRowBtn').onclick = ()=>{
  const ctx=ensureInTable(); if(!ctx) return;
  const colCount = ctx.row.children.length || 1;
  const tr=document.createElement('tr');
  for(let i=0;i<colCount;i++){ const td=document.createElement('td'); td.innerHTML='&nbsp;'; tr.appendChild(td); }
  ctx.row.parentNode.insertBefore(tr, ctx.row.nextSibling);
  scheduleSave();
};
$('addColBtn').onclick = ()=>{
  const ctx=ensureInTable(); if(!ctx) return;
  const rows = Array.from(ctx.table.querySelectorAll('tr'));
  const idx = Array.from(ctx.row.children).indexOf(ctx.cell);
  rows.forEach(tr=>{ const td=document.createElement('td'); td.innerHTML='&nbsp;'; const ref = tr.children[idx]; if(ref && ref.nextSibling) tr.insertBefore(td, ref.nextSibling); else tr.appendChild(td); });
  scheduleSave();
};
$('delRowBtn').onclick = ()=>{
  const ctx=ensureInTable(); if(!ctx) return;
  const tbody = ctx.row.parentNode;
  if(tbody.querySelectorAll('tr').length<=1){ setAppMsg('Bảng cần ít nhất 1 hàng.'); return; }
  ctx.row.remove(); scheduleSave();
};
$('delColBtn').onclick = ()=>{
  const ctx=ensureInTable(); if(!ctx) return;
  const idx = Array.from(ctx.row.children).indexOf(ctx.cell);
  const rows = Array.from(ctx.table.querySelectorAll('tr'));
  const colCount = ctx.row.children.length;
  if(colCount<=1){ setAppMsg('Bảng cần ít nhất 1 cột.'); return; }
  rows.forEach(tr=>{ const cell=tr.children[idx]; if(cell) cell.remove(); });
  scheduleSave();
};
$('delTableBtn').onclick = ()=>{
  const ctx=ensureInTable(); if(!ctx) return;
  ctx.table.remove(); scheduleSave();
};

$('insertDashListBtn').onclick = ()=>{
  if(state.showTrash) return;
  exec('insertUnorderedList');
  // mark nearest ul as dash-list
  const sel=window.getSelection(); let node=sel && sel.anchorNode; if(node && node.nodeType===3) node=node.parentNode;
  const ul = node && node.closest ? node.closest('ul') : null;
  if(ul){ ul.classList.add('dash-list'); ul.classList.remove('checklist'); }
  scheduleSave();
};
$('insertChecklistBtn').onclick = ()=>{
  if(state.showTrash) return;
  const html = '<ul class="checklist"><li><label class="check-item"><input type="checkbox" /> <span>Nội dung</span></label></li></ul>';
  exec('insertHTML', html);
  // place cursor inside the newly inserted checklist text
  const lists = $('editor').querySelectorAll('ul.checklist li span');
  const last = lists[lists.length - 1];
  if(last){
    const range = document.createRange();
    range.selectNodeContents(last);
    range.collapse(false);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  }
  scheduleSave();
};
$('editor').addEventListener('click', (e)=>{
  const cb = e.target && e.target.closest ? e.target.closest('input[type="checkbox"]') : null;
  if(!cb || !$('editor').contains(cb)) return;
  e.preventDefault();
  if(state.showTrash || $('editor').contentEditable==='false') return;
  const next = !cb.checked;
  cb.checked = next;
  if(next) cb.setAttribute('checked','checked'); else cb.removeAttribute('checked');
  scheduleSave();
});

$('editor').addEventListener('keydown', (e)=>{
  if(e.key !== 'Backspace' && e.key !== 'Delete') return;
  if(state.showTrash || $('editor').contentEditable==='false') return;
  const sel = window.getSelection();
  if(!sel || sel.rangeCount===0) return;
  let node = sel.anchorNode;
  if(node && node.nodeType===3) node = node.parentNode;
  const li = node && node.closest ? node.closest('li') : null;
  const checklist = node && node.closest ? node.closest('ul.checklist') : null;
  if(!li || !checklist) return;
  const text = (li.textContent || '').replace(/\u00a0/g,' ').trim();
  // if item is empty, remove the checklist item
  if(text === ''){
    e.preventDefault();
    const ul = li.parentElement;
    li.remove();
    if(ul && ul.querySelectorAll('li').length===0){
      const p=document.createElement('p'); p.innerHTML='<br>'; ul.replaceWith(p);
    }
    scheduleSave();
  }
});

function stripHtml(html){ const div=document.createElement('div'); div.innerHTML=html||''; return (div.textContent||div.innerText||'').replace(/\s+/g,' ').trim(); }
function escapeHtml(s){ return String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])); }

// Session / API
function loadSession(){ try{ const raw=localStorage.getItem('session'); if(!raw) return; const s=JSON.parse(raw); if(s&&s.tokens&&s.user){state.tokens=s.tokens; state.user=s.user;} }catch{} }
function saveSession(){ localStorage.setItem('session', JSON.stringify({tokens:state.tokens,user:state.user})); }
function clearSession(){ localStorage.removeItem('session'); state.tokens=null; state.user=null; state.notes=[]; state.trash=[]; state.selectedId=null; state.workspaces=[]; state.notebooks=[]; }
function authHeaders(){ const h={'Content-Type':'application/json'}; if(state.tokens?.accessToken) h['authorization']=state.tokens.accessToken; if(state.user?._id||state.user?.userId) h['x-client-id']=state.user._id||state.user.userId; return h; }
async function api(path, opts={}){ const res=await fetch(API_BASE+path,{...opts, headers:{...(opts.headers||{}), ...(opts.body?{'Content-Type':'application/json'}:{}), ...(state.tokens?authHeaders():{'Content-Type':'application/json'})}}); const data=await res.json().catch(()=>({})); if(!res.ok){ const err=new Error(data?.message||('HTTP '+res.status)); err.status=res.status; err.data=data; throw err; } return data; }

function showAuth(){ $('authView').classList.remove('hidden'); $('appView').classList.add('hidden'); $('logoutBtn').classList.add('hidden'); }
function showApp(){ $('authView').classList.add('hidden'); $('appView').classList.remove('hidden'); $('logoutBtn').classList.remove('hidden'); }
function setAuthMsg(msg=''){ $('authMsg').textContent=msg; }
function setAppMsg(msg=''){ $('appMsg').textContent=msg; }
function renderAuthMode(){ const signup=state.mode==='signup'; $('authTitle').textContent=signup?'Tạo tài khoản':'Đăng nhập'; $('signupNameWrap').classList.toggle('hidden',!signup); $('authSubmitBtn').textContent=signup?'Đăng ký':'Đăng nhập'; $('authToggleBtn').textContent=signup?'Đã có tài khoản? Đăng nhập':'Tạo tài khoản'; setAuthMsg(''); }
$('authToggleBtn').onclick=()=>{ state.mode=state.mode==='login'?'signup':'login'; renderAuthMode(); };
$('authSubmitBtn').onclick=async()=>{ setAuthMsg(''); const email=$('emailInput').value.trim(); const password=$('passwordInput').value; const name=$('nameInput').value.trim(); try{ const payload=state.mode==='signup'?{name,email,password}:{email,password}; const path=state.mode==='signup'?'/shop/signup':'/shop/login'; const data=await api(path,{method:'POST',body:JSON.stringify(payload)}); state.user=data.metadata.shop; state.tokens=data.metadata.tokens; saveSession(); await bootApp(); }catch(e){ setAuthMsg(e.message||'Lỗi đăng nhập'); } };
$('logoutBtn').onclick=async()=>{ try{ await api('/shop/logout',{method:'POST'}); }catch{} clearSession(); showAuth(); };

function fmtTime(iso){ if(!iso) return ''; return new Date(iso).toLocaleString('vi-VN'); }
function currentList(){ return state.showTrash ? state.trash : state.notes; }
function selectedNote(){ return currentList().find(n=>n._id===state.selectedId) || (state.diagramNote && String(state.diagramNote._id)===String(state.selectedId) ? state.diagramNote : null); }
function renderPagination(){ $('pageInfo').textContent = `Trang ${state.page}/${state.totalPages} • ${state.total} mục`; $('prevPageBtn').disabled = state.page<=1; $('nextPageBtn').disabled = state.page>=state.totalPages; }

function renderWorkspaceNotebookSelectors(){
  const wsSel=$('workspaceSelect'); wsSel.innerHTML='';
  const allOpt=document.createElement('option'); allOpt.value=''; allOpt.textContent='(Tất cả workspace)'; wsSel.appendChild(allOpt);
  state.workspaces.forEach(ws=>{ const o=document.createElement('option'); o.value=ws._id; o.textContent=ws.name; wsSel.appendChild(o); });
  wsSel.value = state.workspaceId || '';
  const nbSel=$('notebookSelect'); nbSel.innerHTML='';
  const allNb=document.createElement('option'); allNb.value=''; allNb.textContent='(Tất cả notebook)'; nbSel.appendChild(allNb);
  state.notebooks.filter(nb=>!state.workspaceId || String(nb.workspace)===String(state.workspaceId)).forEach(nb=>{ const o=document.createElement('option'); o.value=nb._id; o.textContent=nb.name + (nb.topic?` (${nb.topic})`:''); nbSel.appendChild(o); });
  nbSel.value = state.notebookId || '';
}

async function loadWorkspaces(){ const data=await api('/workspaces',{method:'GET'}); state.workspaces=data.metadata||[]; if(state.workspaceId && !state.workspaces.find(w=>w._id===state.workspaceId)) state.workspaceId=''; }
async function loadNotebooks(){ const qs = state.workspaceId ? `?workspaceId=${encodeURIComponent(state.workspaceId)}` : ''; const data=await api('/notebooks'+qs,{method:'GET'}); state.notebooks=data.metadata||[]; if(state.notebookId && !state.notebooks.find(n=>n._id===state.notebookId)) state.notebookId=''; }

$('workspaceSelect').onchange = async ()=>{ state.workspaceId=$('workspaceSelect').value||''; state.notebookId=''; state.page=1; await loadNotebooks(); renderWorkspaceNotebookSelectors(); await refreshCurrentView(); };
$('notebookSelect').onchange = async ()=>{ state.notebookId=$('notebookSelect').value||''; state.page=1; await refreshCurrentView(); };

$('newWorkspaceBtn').onclick = async ()=>{
  const name = prompt('Tên workspace:'); if(!name) return;
  try{ const data=await api('/workspaces',{method:'POST', body:JSON.stringify({name:name.trim()})}); await loadWorkspaces(); state.workspaceId=data.metadata._id; await loadNotebooks(); state.notebookId=''; renderWorkspaceNotebookSelectors(); await refreshCurrentView(); }catch(e){ setAppMsg(e.message); }
};
function renderList(){
  const list=$('notesList'); const items=currentList();
  $('listTitle').textContent = (state.showTrash?`Thùng rác (${state.total})`:`Pages (${state.total})`);
  list.innerHTML='';
  if(!items.length){ list.innerHTML=`<div class="muted" style="padding:8px;">${state.showTrash?'Thùng rác trống.':'Chưa có page.'}</div>`; renderPagination(); return; }
  for(const note of items){
    const el=document.createElement('div'); el.className='note-item'+(note._id===state.selectedId?' active':'');
    const title=(note.title||'').trim()||'(Không tiêu đề)';
    const subtitle = (note.topic||'').trim();
    el.innerHTML = `<div class="note-title">${escapeHtml(title)}</div><div class="muted" style="font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(subtitle||'—')}</div><div class="note-meta"><span>${note.isPinned?'<span class=\"pill\">Đã ghim</span>':''} ${note.contentFormat==='markdown'?'<span class=\"pill\">MD</span>':''}</span><span>${fmtTime(note.updatedAt)}</span></div>`;
    el.onclick=()=>selectNote(note._id); list.appendChild(el);
  }
  renderPagination();
}

function setEditorReadOnly(readOnly){ $('editor').contentEditable = readOnly ? 'false':'true'; $('titleInput').disabled=readOnly; $('topicInput').disabled=readOnly; $('markdownInput').disabled=readOnly; document.querySelectorAll('#rteToolbar button,#rteToolbar select,#modeSelect').forEach(el=>{ if(el.id==='modeSelect') el.disabled = readOnly; else el.disabled = readOnly; }); $('rteToolbar').style.opacity = readOnly?'.6':'1'; }
function renderMarkdownPreview(){ const md=$('markdownInput').value||''; $('markdownPreview').innerHTML = md.trim() ? marked.parse(md) : '<span class="muted">Chưa có nội dung markdown.</span>'; }
function applyModeUI(format){ const isMd = format==='markdown'; $('markdownBlock').classList.toggle('hidden', !isMd); $('richBlock').classList.toggle('hidden', isMd); $('modeSelect').value = isMd ? 'markdown':'html'; }

function renderEditor(){
  const note=selectedNote(); const show=!!note && !!state.editorOpen;
  $('emptyState').classList.add('hidden');
  $('editorWrap').classList.toggle('hidden', !show);
  $('restoreBtn').classList.toggle('hidden', !(show && state.showTrash)); $('permanentDeleteBtn').classList.toggle('hidden', !(show && state.showTrash));
  $('pinBtn').classList.toggle('hidden', !show || state.showTrash); $('deleteBtn').classList.toggle('hidden', !show || state.showTrash);
  setEditorReadOnly(state.showTrash);
  if(!show || !note) return;
  $('titleInput').value = note.title||'';
  $('topicInput').value = note.topic||'';
  state.loadingEditor=true;
  const fmt = note.contentFormat==='markdown' ? 'markdown' : 'html';
  applyModeUI(fmt);
  if(fmt==='markdown'){ $('markdownInput').value = note.content||''; $('editor').innerHTML=''; renderMarkdownPreview(); }
  else { $('editor').innerHTML = note.content||''; $('markdownInput').value=''; $('markdownPreview').innerHTML=''; }
  state.loadingEditor=false;
  $('pinBtn').textContent = note.isPinned ? 'Bỏ ghim' : 'Ghim';
  $('noteMeta').textContent = `Tạo: ${fmtTime(note.createdAt)} • Sửa: ${fmtTime(note.updatedAt)}${note.deletedAt?' • Đã xóa: '+fmtTime(note.deletedAt):''} • Định dạng: ${fmt.toUpperCase()}`;
  $('saveStatus').textContent = state.showTrash ? 'Đang xem trong thùng rác (chỉ đọc)' : 'Đã tải';
}
function selectNote(id){ state.selectedId=id; state.diagramNote=null; state.editorOpen=true; renderList(); renderEditor(); setAppMsg(''); }

async function loadNotes(){
  const q=$('searchInput').value.trim(); const params=new URLSearchParams({page:String(state.page), limit:String(state.limit)});
  if(q) params.set('q', q); if(state.workspaceId) params.set('workspaceId', state.workspaceId); if(state.notebookId) params.set('notebookId', state.notebookId);
  const data=await api('/notes?'+params.toString(),{method:'GET'});
  state.notes=data.metadata.items||[]; state.total=data.metadata.total||0; state.totalPages=data.metadata.totalPages||1; state.page=data.metadata.page||1;
  if(state.selectedId && !state.notes.find(n=>n._id===state.selectedId) && !state.showTrash) state.selectedId = state.notes[0]?._id || null;
}
async function loadTrash(){ const params=new URLSearchParams({page:String(state.page), limit:String(state.limit)}); if(state.workspaceId) params.set('workspaceId', state.workspaceId); if(state.notebookId) params.set('notebookId', state.notebookId); const data=await api('/notes/trash?'+params.toString(),{method:'GET'}); state.trash=data.metadata.items||[]; state.total=data.metadata.total||0; state.totalPages=data.metadata.totalPages||1; state.page=data.metadata.page||1; if(state.selectedId && !state.trash.find(n=>n._id===state.selectedId) && state.showTrash) state.selectedId = state.trash[0]?._id || null; }
async function refreshCurrentView(){ setAppMsg(''); if(state.showTrash) await loadTrash(); else await loadNotes(); renderList(); renderEditor(); if(!$('diagramWrap').classList.contains('hidden')){ await loadWorkspacePagesForDiagram(); renderDiagram(); } }

$('refreshBtn').onclick = ()=>refreshCurrentView().catch(e=>setAppMsg(e.message));
$('trashToggleBtn').onclick = async ()=>{ state.showTrash=!state.showTrash; $('trashToggleBtn').textContent = state.showTrash ? '← Pages':'Thùng rác'; state.selectedId=null; state.page=1; await refreshCurrentView(); };
$('searchInput').addEventListener('input', ()=>{ if(state.showTrash) return; clearTimeout(state.searchTimer); state.searchTimer=setTimeout(()=>{ state.page=1; loadNotes().then(()=>{renderList(); renderEditor();}).catch(e=>setAppMsg(e.message)); },300); });
$('prevPageBtn').onclick = async ()=>{ if(state.page<=1) return; state.page--; await refreshCurrentView(); };
$('nextPageBtn').onclick = async ()=>{ if(state.page>=state.totalPages) return; state.page++; await refreshCurrentView(); };


async function loadNotebookPagesForDiagram(notebookId){
  const data = await api('/notes?notebookId='+encodeURIComponent(notebookId)+'&page=1&limit=100', {method:'GET'});
  state.notebookPages[notebookId] = data.metadata?.items || [];
}
// Page gốc của workspace (không thuộc notebook) cũng là node trên sơ đồ.
async function loadWorkspacePagesForDiagram(){
  if(!state.workspaceId){ state.workspacePages = []; return; }
  const data = await api('/notes?workspaceId='+encodeURIComponent(state.workspaceId)+'&page=1&limit=100', {method:'GET'});
  state.workspacePages = (data.metadata?.items || []).filter(n => !n.notebook);
}
function diagramPageList(sel){ return sel.notebookId ? (state.notebookPages[sel.notebookId]||[]) : (state.workspacePages||[]); }
async function reloadDiagramPages(sel){
  if(sel.notebookId) await reloadDiagramPages(sel);
  else await loadWorkspacePagesForDiagram();
}
// API trả về bản ghi mới nhất trước; trên sơ đồ ta xếp theo createdAt để node mới luôn nằm cuối (hàng dưới).
const byOldest = (a,b)=>{
  const ta = Date.parse(a.createdAt || 0), tb = Date.parse(b.createdAt || 0);
  if (ta !== tb) return ta - tb;
  return String(a._id || '').localeCompare(String(b._id || ''));
};
// Page có thể làm node cha của page khác: dựng cây từ danh sách phẳng.
function noteChildren(notes, parentId){
  return notes.filter(n => String(n.parent || '') === String(parentId || '')).sort(byOldest);
}
function noteTree(notes, parentId){
  const out = [];
  noteChildren(notes, parentId).forEach(n => {
    out.push(n);
    noteTree(notes, n._id).forEach(c => out.push(c));
  });
  return out;
}
function applyDiagramSelection(){
  const sel = state.selectedDiagramNode;
  document.querySelectorAll('#diagramCanvas .nb-node, #diagramCanvas .page-node, #diagramCanvas .ws-node').forEach(g=>{
    let match = false;
    if(sel){
      if(sel.type==='workspace') match = g.classList.contains('ws-node') && g.getAttribute('data-wsid')===sel.id;
      else if(sel.type==='notebook') match = g.classList.contains('nb-node') && g.getAttribute('data-nbid')===sel.id;
      else match = g.classList.contains('page-node') && g.getAttribute('data-pid')===sel.id;
    }
    g.classList.toggle('diagram-selected', !!match);
  });
}
function setDiagramSelected(sel){
  state.selectedDiagramNode = sel;
  if(!sel){ $('diagramSelectedLabel').textContent='Chưa chọn node'; applyDiagramSelection(); return; }
  $('diagramSelectedLabel').textContent = `Đang chọn: ${sel.type==='notebook'?'Notebook':(sel.type==='workspace'?'Workspace':'Page')} - ${sel.label || ''}`;
  applyDiagramSelection();
}
async function openDiagramNote(nbid, pid, { openEditor = false } = {}){
  state.editorOpen = !!openEditor;
  state.notebookId = nbid || '';
  $('notebookSelect').value = state.notebookId;
  state.showTrash = false;
  $('trashToggleBtn').textContent = 'Thùng rác';
  state.page = 1;
  $('searchInput').value = '';
  state.selectedId = pid;
  try{
    const res = await api('/notes/'+pid,{method:'GET'});
    state.diagramNote = res?.metadata || null;
    await loadNotes();
    state.selectedId = pid;
    renderList(); renderEditor();
  }catch(e){
    if(!state.diagramNote || String(state.diagramNote._id)!==String(pid)){
      const hint = (state.workspacePages||[]).find(p=>p._id===pid) || Object.values(state.notebookPages||{}).flat().find(p=>p._id===pid);
      state.diagramNote = hint || null;
    }
    renderList(); renderEditor();
    setAppMsg(e.message);
  }
}
function renderDiagram(){
  const wrap = $('diagramCanvas');
  const ws = state.workspaces.find(w=>w._id===state.workspaceId);
  const nbs = state.notebooks.filter(nb=>!state.workspaceId || String(nb.workspace)===String(state.workspaceId)).sort(byOldest);

  const esc = (s)=>String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const trunc = (s, n)=>{ const t=String(s||'').trim(); return t.length>n ? t.slice(0, n).trimEnd() : t; };
  function wrapLabel(s, maxChars, maxLines=2){
    const t = String(s||'').trim();
    if(!t) return [''];
    if(t.length <= maxChars) return [t];
    const words = t.split(/\s+/).filter(Boolean);
    const lines = [];
    let cur = '';
    const pushCur = ()=>{ if(cur){ lines.push(cur); cur=''; } };
    for(const w of words){
      if(lines.length >= maxLines) break;
      const candidate = cur ? (cur + ' ' + w) : w;
      if(candidate.length <= maxChars){
        cur = candidate;
      } else {
        if(cur){ pushCur(); if(lines.length >= maxLines) { cur = w; break; } }
        if(w.length > maxChars){
          let rest = w;
          while(rest.length > maxChars && lines.length < maxLines - 1){
            lines.push(rest.slice(0, maxChars-1) + '…');
            rest = rest.slice(maxChars-1);
          }
          cur = rest;
        } else {
          cur = w;
        }
      }
    }
    if(cur && lines.length < maxLines) lines.push(cur);
    return lines.slice(0, maxLines);
  }
  const isSel = (type,id)=> state.selectedDiagramNode && state.selectedDiagramNode.type===type && state.selectedDiagramNode.id===id;

  const wsX = 30, wsW = 220, wsH = 60;
  const nbX = 290, nbW = 240, nbH = 54;
  const pageGap = 290, pageW = 240, pageH = 54;
  const baseRowH = 66;
  const topPad = 110;

  // Sắp xếp cây: cột = độ sâu (ngang), hàng = thứ tự node con (node đã có con thì node mới xuống dòng).
  const pos = {};
  const edges = [];
  let totalRows = 0;
  function placeChildren(notes, parentId, col, startRow, parentKey){
    // Node con luôn bắt đầu ở hàng bên dưới node cha (không cùng hàng).
    let r = startRow + 1;
    noteChildren(notes, parentId).forEach(n=>{
      const key = 'p:'+n._id;
      pos[key] = { col, row:r, node:n };
      edges.push({ from:parentKey, to:key });
      if(state.collapsedPages[n._id]){ r += 1; return; }
      const childRows = placeChildren(notes, n._id, col+1, r, key);
      r += Math.max(childRows, 1);
    });
    return r - startRow;
  }

  // Page gốc (con trực tiếp của Workspace) nằm trước các Notebook.
  const wsPages = state.workspacePages || [];
  // Chỉ các page gốc (parent rỗng) được xếp ở hàng ngoài; con cháu do placeChildren lo.
  noteChildren(wsPages, '').forEach(p=>{
    const row = totalRows;
    const key = 'p:'+p._id;
    pos[key] = { col:1, row, node:p };
    edges.push({ from:'ws', to:key });
    if(!state.collapsedPages[p._id]){
      const used = placeChildren(wsPages, p._id, 2, row, key);
      totalRows = row + Math.max(used, 1);
    } else {
      totalRows = row + 1;
    }
  });

  nbs.forEach(nb=>{
    const startRow = totalRows;
    const nbKey = 'nb:'+nb._id;
    pos[nbKey] = { col:0, row:startRow, node:nb };
    if(state.expandedNotebooks[nb._id]){
      const used = placeChildren(state.notebookPages[nb._id] || [], '', 1, startRow, nbKey);
      totalRows = startRow + Math.max(used, 1);
    } else {
      totalRows = startRow + 1;
    }
  });

  // Dynamic row heights (taller rows when node name wraps to multiple lines)
  const rowHeights = Array.from({length: totalRows}, ()=>baseRowH);
  Object.values(pos).forEach(p=>{
    const isNotebook = p.col === 0;
    const name = isNotebook ? (p.node?.name || '(không tên)') : (p.node?.title || '(Không tiêu đề)');
    const nameLines = wrapLabel(name, 28, 20).length;
    // text sits above the wire: top padding + title lines + gap above wire + bottom padding
    const needed = 14 + (nameLines * 14) + 24;
    if(needed > rowHeights[p.row]) rowHeights[p.row] = needed;
  });
  const rowTopsArr = [];
  let accY = topPad;
  for(let i=0;i<totalRows;i++){ rowTopsArr[i]=accY; accY += rowHeights[i]; }
  const rowTop = (row)=> rowTopsArr[row] ?? (topPad + row*baseRowH);
  const rowHOf = (row)=> rowHeights[row] ?? baseRowH;
  const rowCenter = (row)=> rowTop(row) + rowHOf(row)/2;

  const maxCol = Math.max(1, ...Object.values(pos).map(p=>p.col));
  const width = Math.max(980, nbX + nbW + 80 + (maxCol * pageGap));
  const height = Math.max(300, accY + 40);
  const nodeX = (col)=> col===0 ? nbX : nbX + nbW + 50 + (col-1)*pageGap;
  // place wire near bottom of row so multi-line text sits above the wire (not crossing it)
  const nbCy = (row)=> rowTop(row) + rowHOf(row) - 16;
  const pageCy = (row)=> rowTop(row) + rowHOf(row) - 16;

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs><style>
    .label{font:13px sans-serif;fill:#1f2937;dominant-baseline:middle;text-anchor:middle}
    .label-sm{font:12px sans-serif;fill:#334155;dominant-baseline:middle;text-anchor:middle}
    .line{stroke:#94a3b8;stroke-width:1.5}
    .hint{font:11px sans-serif;fill:#6b7280;dominant-baseline:middle;text-anchor:middle}
    .node-text{font:13px sans-serif;dominant-baseline:middle;text-anchor:middle;paint-order:stroke fill;stroke:var(--panel,#fff);stroke-width:6px;stroke-linejoin:round}
    .node-sub{font:11px sans-serif;fill:#6b7280;dominant-baseline:middle;text-anchor:middle;paint-order:stroke fill;stroke:var(--panel,#fff);stroke-width:5px;stroke-linejoin:round}
    .node-hit{fill:transparent;stroke:transparent}
    .sel-underline{opacity:0}
    .diagram-selected .node-text{font-weight:700;stroke-width:7px}
    .diagram-selected .sel-underline{opacity:1;stroke-width:2.2}
  </style></defs>`;

  // Workspace node (left, căn giữa theo chiều cao) - text on wire
  const wsLines = wrapLabel(ws?.name || 'Workspace', 28, 20);
  const wsMidY = totalRows ? (rowTop(0) + rowTop(totalRows-1) + rowHOf(totalRows-1)) / 2 : (topPad + 40);
  const wsSel = isSel('workspace', ws?._id || '');
  const wsColor = ws?.color || '#2563eb';
  const wsTextX = wsX + wsW/2;
  const lineH = 14;
  const wsTitleY = wsMidY - 8 - (wsLines.length - 1) * lineH;
  svg += `<g data-wsid="${ws?._id||''}" class="ws-node${wsSel?' diagram-selected':''}" style="cursor:pointer">`;
  svg += `<title>${esc(ws?.name || 'Workspace')}</title>`;
  svg += `<line class="line" x1="${wsX}" y1="${wsMidY}" x2="${wsX+wsW}" y2="${wsMidY}" style="stroke:${wsColor};stroke-width:2.4"/>`;
  svg += `<circle cx="${wsX}" cy="${wsMidY}" r="4" fill="${wsColor}"/>`;
  svg += `<text class="node-text" x="${wsTextX}" y="${wsTitleY}" style="fill:${wsColor}">${wsLines.map((ln,i)=>`<tspan x="${wsTextX}" dy="${i===0?0:14}">${esc(ln)}</tspan>`).join('')}</text>`;
  svg += `<line class="sel-underline" x1="${wsTextX-50}" y1="${wsTitleY-10}" x2="${wsTextX+50}" y2="${wsTitleY-10}" style="stroke:${wsColor}"/>`;
  svg += `<rect class="node-hit" x="${wsX}" y="${wsTitleY-16}" width="${wsW}" height="${(wsLines.length*14) + 24}"/>`;
  svg += `</g>`;

  if(nbs.length===0 && wsPages.length===0){
    svg += `<text class="label" x="${nbX+nbW/2}" y="${topPad+nbH/2}" style="fill:#6b7280">Chưa có node. Bấm "+ Thêm node".</text>`;
  }

  // Connections (orthogonal/elbow bus) - avoids overlapping wires when a node has many children
  const lineW = (level)=> Math.max(0.8, 2.2 - level * 0.35); // smaller for deeper levels
  const conns = [];
  const wsColorLine = (ws && ws.color) || '#2563eb';
  nbs.forEach(nb=>{
    const p = pos['nb:'+nb._id];
    if(!p) return;
    conns.push({ fromKey:'ws', fromX: wsX+wsW, fromY: wsMidY, toX: nodeX(0), toY: nbCy(p.row), level: 1, color: wsColorLine });
  });
  edges.forEach(e=>{
    const to = pos[e.to];
    if(!to) return;
    const toY = pageCy(to.row);
    const toX = nodeX(to.col);
    const level = to.col + 1; // page col1 => 2, col2 => 3...
    if(e.from === 'ws'){
      conns.push({ fromKey:'ws', fromX: wsX+wsW, fromY: wsMidY, toX, toY, level, color: wsColorLine });
      return;
    }
    const from = pos[e.from];
    if(!from) return;
    const fromX = from.col===0 ? nodeX(0)+nbW : nodeX(from.col)+pageW;
    const fromY = from.col===0 ? nbCy(from.row) : pageCy(from.row);
    const fromColor = from.node?.color || (from.col===0 ? '#7c3aed' : '#0ea5e9');
    conns.push({ fromKey: e.from, fromX, fromY, toX, toY, level, color: fromColor });
  });
  const byFrom = new Map();
  conns.forEach(c=>{ if(!byFrom.has(c.fromKey)) byFrom.set(c.fromKey, []); byFrom.get(c.fromKey).push(c); });
  byFrom.forEach(list=>{
    // group by destination column so a single bus stays aligned
    const byToX = new Map();
    list.forEach(c=>{ const k=String(c.toX); if(!byToX.has(k)) byToX.set(k, []); byToX.get(k).push(c); });
    byToX.forEach(group=>{
      const fromX = group[0].fromX;
      const fromY = group[0].fromY;
      const toX = group[0].toX;
      const sw = lineW(group[0].level || 1);
      const stroke = group[0].color || '#94a3b8';
      const gap = toX - fromX;
      const busX = Math.min(toX - 10, Math.max(fromX + 14, fromX + Math.min(28, gap / 2)));
      // trunk from parent to bus
      svg += `<line class="line" x1="${fromX}" y1="${fromY}" x2="${busX}" y2="${fromY}" style="stroke:${stroke};stroke-width:${sw}"/>`;
      const ys = group.map(g=>g.toY).concat([fromY]);
      const minY = Math.min(...ys);
      const maxY = Math.max(...ys);
      // vertical bus
      if(maxY - minY > 0.5){
        svg += `<line class="line" x1="${busX}" y1="${minY}" x2="${busX}" y2="${maxY}" style="stroke:${stroke};stroke-width:${sw}"/>`;
      }
      // stubs to children
      group.forEach(g=>{
        svg += `<line class="line" x1="${busX}" y1="${g.toY}" x2="${g.toX}" y2="${g.toY}" style="stroke:${stroke};stroke-width:${sw}"/>`;
      });
    });
  });

  // Notebook nodes (text on wire)
  nbs.forEach(nb=>{
    const p = pos['nb:'+nb._id];
    if(!p) return;
    const x = nodeX(0), y = topPad + p.row*rowH, cy = nbCy(p.row);
    const nameLines = wrapLabel(nb.name || '(không tên)', 28, 20);
    const expanded = !!state.expandedNotebooks[nb._id];
    const nbColor = nb.color || '#7c3aed';
    const selected = isSel('notebook', nb._id);
    const tx = x + nbW/2;
    const lineH = 14;
    const titleY = cy - 8 - (nameLines.length - 1) * lineH;
    svg += `<g data-nbid="${nb._id}" class="nb-node${selected?' diagram-selected':''}" style="cursor:pointer">`;
    svg += `<title>${esc(nb.name || '')}</title>`;
    svg += `<line class="line" x1="${x}" y1="${cy}" x2="${x+nbW}" y2="${cy}" style="stroke:${nbColor};stroke-width:${lineW(1)}"/>`;
    svg += `<text class="node-text" x="${tx}" y="${titleY}" style="fill:${nbColor}">${nameLines.map((ln,i)=>`<tspan x="${tx}" dy="${i===0?0:14}">${esc(ln)}</tspan>`).join('')}</text>`;
    svg += `<line class="sel-underline" x1="${tx-50}" y1="${titleY-10}" x2="${tx+50}" y2="${titleY-10}" style="stroke:${nbColor}"/>`;
    svg += `<rect class="node-hit" x="${x}" y="${titleY-16}" width="${nbW-28}" height="${(nameLines.length*14) + 30}"/>`;
    svg += `<g class="toggle-node" data-ttype="notebook" data-id="${nb._id}" style="cursor:pointer">`;
    svg += `<circle cx="${x+nbW-10}" cy="${cy}" r="9" fill="var(--panel,#fff)" stroke="${nbColor}" stroke-width="1.5"/>`;
    svg += `<text x="${x+nbW-10}" y="${cy+1}" style="font:13px sans-serif;fill:${nbColor};text-anchor:middle;dominant-baseline:middle">${expanded?'−':'+'}</text>`;
    svg += `</g>`;
    svg += `</g>`;
  });

  // Page nodes (text on wire)
  Object.values(pos).filter(p=>p.col>0).forEach(p=>{
    const nb = p.node;
    const nbid = nb.notebook || '';
    const x = nodeX(p.col), cy = pageCy(p.row), y = cy-pageH/2;
    const rawTitle = (nb.title||'(Không tiêu đề)').trim();
    const titleLines = wrapLabel(rawTitle, 28, 20);
    const pColor = nb.color || '#0ea5e9';
    const pSel = isSel('page', nb._id);
    const hasKids = diagramPageList({notebookId:nbid}).some(n => String(n.parent||'') === String(nb._id));
    const collapsed = !!state.collapsedPages[nb._id];
    // (đã bỏ dấu ... theo yêu cầu)
    const tx = x + pageW/2;
    const lineH = 14;
    const titleY = cy - 8 - (titleLines.length - 1) * lineH;
    svg += `<g data-nbid="${nbid}" data-pid="${nb._id}" class="page-node${pSel?' diagram-selected':''}" style="cursor:pointer">`;
    svg += `<title>${esc(nb.title || '')}</title>`;
    svg += `<line class="line" x1="${x}" y1="${cy}" x2="${x+pageW}" y2="${cy}" style="stroke:${pColor};stroke-width:${lineW(p.col + 1)}"/>`;
    svg += `<text class="node-text" x="${tx}" y="${titleY}" style="fill:${pColor};font-size:12px">${titleLines.map((ln,i)=>`<tspan x="${tx}" dy="${i===0?0:14}">${esc(ln)}</tspan>`).join('')}</text>`;
    svg += `<line class="sel-underline" x1="${tx-50}" y1="${titleY-10}" x2="${tx+50}" y2="${titleY-10}" style="stroke:${pColor}"/>`;
    svg += `<rect class="node-hit" x="${x}" y="${titleY-16}" width="${pageW-(hasKids?26:0)}" height="${(titleLines.length*14) + 30}"/>`;
    if(hasKids){
      svg += `<g class="toggle-node" data-ttype="page" data-id="${nb._id}" style="cursor:pointer">`;
      svg += `<circle cx="${x+pageW-10}" cy="${cy}" r="9" fill="var(--panel,#fff)" stroke="${pColor}" stroke-width="1.4"/>`;
      svg += `<text x="${x+pageW-10}" y="${cy+1}" style="font:12px sans-serif;fill:${pColor};text-anchor:middle;dominant-baseline:middle">${collapsed?'+':'−'}</text>`;
      svg += `</g>`;
    }
    svg += `</g>`;
  });

  svg += `</svg>`;
  wrap.innerHTML = svg;
  applyDiagramSelection();

  wrap.querySelectorAll('.ws-node').forEach(g=>{
    bindNodeDoublePress(g, ()=>{
      const id = g.getAttribute('data-wsid');
      const wsObj = state.workspaces.find(w=>w._id===id);
      return {type:'workspace', id, label: wsObj?.name||''};
    });
    g.addEventListener('click', async ()=>{
      const id = g.getAttribute('data-wsid'); if(!id) return;
      state.workspaceId = id;
      const wsObj = state.workspaces.find(w=>w._id===id);
      $('workspaceSelect').value = id;
      state.notebookId=''; state.page=1;
      setDiagramSelected({type:'workspace', id, label: wsObj?.name||''});
      await loadNotebooks(); renderWorkspaceNotebookSelectors();
      await refreshCurrentView();
      renderDiagram();
    });
  });
  wrap.querySelectorAll('.nb-node').forEach(g=>{
    bindNodeDoublePress(g, ()=>{
      const id = g.getAttribute('data-nbid');
      const nb = nbs.find(n=>n._id===id);
      return {type:'notebook', id, label: nb?.name || ''};
    });
    g.addEventListener('click', ()=>{
      const id = g.getAttribute('data-nbid');
      const nb = nbs.find(n=>n._id===id);
      setDiagramSelected({type:'notebook', id, label: nb?.name || ''});
    });
  });
  wrap.querySelectorAll('.page-node').forEach(g=>{
    bindNodeDoublePress(g, ()=>{
      const nbid = g.getAttribute('data-nbid');
      const pid = g.getAttribute('data-pid');
      const allPages = Object.values(pos).filter(p=>p.col>0).map(p=>p.node);
      const p = allPages.find(x=>x._id===pid);
      return {type:'page', id: pid, notebookId: nbid, workspaceId: nbid ? '' : state.workspaceId, parentId: p?.parent || '', label: p?.title || ''};
    });
    g.addEventListener('click', async ()=>{
      const nbid = g.getAttribute('data-nbid');
      const pid = g.getAttribute('data-pid');
      const allPages = Object.values(pos).filter(p=>p.col>0).map(p=>p.node);
      const p = allPages.find(x=>x._id===pid);
      setDiagramSelected({type:'page', id: pid, notebookId: nbid, workspaceId: nbid ? '' : state.workspaceId, parentId: p?.parent || '', label: p?.title || ''});
      try { await openDiagramNote(nbid, pid); } catch(e){ setAppMsg(e.message); }
    });
  });
  wrap.querySelectorAll('.toggle-node').forEach(g=>{
    g.addEventListener('click', async (e)=>{
      e.stopPropagation();
      const type = g.getAttribute('data-ttype');
      const id = g.getAttribute('data-id');
      if(type==='notebook'){
        state.expandedNotebooks[id] = !state.expandedNotebooks[id];
        if(state.expandedNotebooks[id] && !state.notebookPages[id]){
          try { await loadNotebookPagesForDiagram(id); } catch(err){ setAppMsg(err.message); }
        }
      } else {
        state.collapsedPages[id] = !state.collapsedPages[id];
      }
      renderDiagram();
    });
  });
}

async function promptNodeInfo(titleDefault, topicDefault){
  const title = prompt('Tên node (tiêu đề):', titleDefault);
  if(title===null) return null;
  const topic = prompt('Chủ đề / phụ đề của node:', topicDefault || '');
  if(topic===null) return null;
  return { title: title.trim(), topic: topic.trim() };
}

function hideNodeMenu(){ const m=$('nodeMenu'); if(m) m.classList.add('hidden'); }
function showNodeMenu(clientX, clientY, sel){
  const m=$('nodeMenu'); if(!m) return;
  if(sel) setDiagramSelected(sel);
  $('nodeMenuTitle').textContent = sel ? `${sel.type==='workspace'?'Workspace':(sel.type==='notebook'?'Notebook':'Page')}: ${sel.label||''}` : 'Node';
  m.classList.remove('hidden');
  // position within viewport
  const pad = 8;
  const menuW = 180, menuH = 210;
  let left = clientX + 4;
  let top = clientY + 4;
  if(left + menuW > window.innerWidth - pad) left = window.innerWidth - menuW - pad;
  if(top + menuH > window.innerHeight - pad) top = window.innerHeight - menuH - pad;
  m.style.left = Math.max(pad, left) + 'px';
  m.style.top = Math.max(pad, top) + 'px';
}
document.addEventListener('click', (e)=>{
  const m=$('nodeMenu'); if(!m || m.classList.contains('hidden')) return;
  if(e.target.closest('#nodeMenu')) return;
  hideNodeMenu();
});
document.addEventListener('scroll', hideNodeMenu, true);
window.addEventListener('resize', hideNodeMenu);
function bindNodeDoublePress(g, getSel){
  g.addEventListener('dblclick', (e)=>{
    if(e.target && e.target.closest && e.target.closest('.toggle-node')) return;
    e.preventDefault();
    e.stopPropagation();
    g.__suppressClickUntil = Date.now() + 500;
    const sel = getSel();
    if(sel) showNodeMenu(e.clientX, e.clientY, sel);
  });
  g.addEventListener('click', (e)=>{
    if(g.__suppressClickUntil && Date.now() < g.__suppressClickUntil){
      e.stopImmediatePropagation();
      e.preventDefault();
    }
  }, true);
}

$('nodeMenuClose').onclick = hideNodeMenu;
$('nodeMenuEdit').onclick = async ()=>{
  hideNodeMenu();
  const sel = state.selectedDiagramNode;
  if(!sel || sel.type !== 'page'){ setAppMsg('Chọn node Page để soạn thảo.'); return; }
  try { await openDiagramNote(sel.notebookId||'', sel.id, { openEditor: true }); } catch(e){ setAppMsg(e.message); }
};
$('nodeMenuAdd').onclick = ()=>{ hideNodeMenu(); $('addNodeBtn').click(); };
$('nodeMenuRename').onclick = ()=>{ hideNodeMenu(); $('renameNodeBtn').click(); };
$('nodeMenuColor').onclick = ()=>{ hideNodeMenu(); $('colorNodeBtn').click(); };
$('nodeMenuDelete').onclick = ()=>{ hideNodeMenu(); $('deleteNodeBtn').click(); };
$('closeEditorBtn').onclick = ()=>{ state.editorOpen = false; renderEditor(); };

$('addNodeBtn').onclick = async ()=>{
  try{
    if(!state.workspaceId){ setAppMsg('Chọn workspace trước.'); return; }
    const sel = state.selectedDiagramNode;
    if(sel && sel.type==='workspace'){ state.workspaceId = sel.id; $('workspaceSelect').value = sel.id; }
    if(sel && sel.type==='notebook'){
      const info = await promptNodeInfo('Page mới', ''); if(!info) return;
      const data = await api('/notes',{method:'POST', body:JSON.stringify({title:info.title||'Page mới', topic:info.topic, content:'', contentFormat:'html', notebookId: sel.id, workspaceId: state.workspaceId})});
      state.expandedNotebooks[sel.id] = true;
      await loadNotebookPagesForDiagram(sel.id);
      const addedRoot = (state.notebookPages[sel.id]||[]).find(x=>x._id===data.metadata._id);
      if (addedRoot && addedRoot.parent === undefined) addedRoot.parent = null;
      setDiagramSelected({type:'page', id:data.metadata._id, notebookId:sel.id, parentId:'', label:data.metadata.title});
      await refreshCurrentView();
      renderDiagram();
      return;
    }
    if(sel && sel.type==='page'){
      const info = await promptNodeInfo('Node mới', ''); if(!info) return;
      const nbId = sel.notebookId || '';
      const body = { title:info.title||'Node mới', topic:info.topic, content:'', contentFormat:'html', workspaceId: state.workspaceId, parentId: sel.id };
      if(nbId) body.notebookId = nbId;
      const data = await api('/notes',{method:'POST', body:JSON.stringify(body)});
      if(nbId){
        state.expandedNotebooks[nbId] = true;
        await loadNotebookPagesForDiagram(nbId);
        const addedChild = (state.notebookPages[nbId]||[]).find(x=>x._id===data.metadata._id);
        if (addedChild && addedChild.parent === undefined) addedChild.parent = sel.id;
      } else {
        await loadWorkspacePagesForDiagram();
        const addedChild = state.workspacePages.find(x=>x._id===data.metadata._id);
        if (addedChild && addedChild.parent === undefined) addedChild.parent = sel.id;
      }
      setDiagramSelected({type:'page', id:data.metadata._id, notebookId:nbId, workspaceId: nbId?'':state.workspaceId, parentId:sel.id, label:data.metadata.title});
      await refreshCurrentView();
      renderDiagram();
      return;
    }
    // Ở node gốc (Workspace): thêm node = tạo Page gốc, không tự tạo Notebook mới.
    const info = await promptNodeInfo('Page mới', ''); if(!info) return;
    const data = await api('/notes',{method:'POST', body:JSON.stringify({title:info.title||'Page mới', topic:info.topic, content:'', contentFormat:'html', workspaceId:state.workspaceId})});
    await loadWorkspacePagesForDiagram();
    const added = state.workspacePages.find(x=>x._id===data.metadata._id);
    if (added && added.parent === undefined) added.parent = null;
    setDiagramSelected({type:'page', id:data.metadata._id, notebookId:'', workspaceId:state.workspaceId, parentId:'', label:data.metadata.title});
    await refreshCurrentView();
    renderDiagram();
  }catch(e){ setAppMsg(e.message); }
};

$('renameNodeBtn').onclick = async ()=>{
  const sel = state.selectedDiagramNode; if(!sel){ setAppMsg('Chọn node để sửa.'); return; }
  try{
    if(sel.type==='workspace'){
      const w = state.workspaces.find(x=>x._id===sel.id);
      const name = prompt('Sửa tên workspace:', w?.name||''); if(name===null) return;
      const finalName = name.trim() || w?.name || 'Workspace';
      await api('/workspaces/'+sel.id,{method:'PATCH', body:JSON.stringify({name:finalName})});
      await loadWorkspaces(); renderWorkspaceNotebookSelectors();
      setDiagramSelected({type:'workspace', id:sel.id, label:finalName});
      renderDiagram();
      return;
    }
    if(sel.type==='notebook'){
      const nb = state.notebooks.find(n=>n._id===sel.id);
      const name = prompt('Sửa tên notebook:', nb?.name||''); if(name===null) return;
      const topic = prompt('Sửa chủ đề / phụ đề:', nb?.topic||''); if(topic===null) return;
      await api('/notebooks/'+sel.id,{method:'PATCH', body:JSON.stringify({name:name.trim()||nb?.name||'Notebook', topic:topic.trim()})});
      await loadNotebooks(); renderWorkspaceNotebookSelectors(); renderDiagram();
    } else {
      const pages = diagramPageList(sel);
      const p = pages.find(x=>x._id===sel.id);
      const title = prompt('Sửa tiêu đề node:', p?.title||''); if(title===null) return;
      const topic = prompt('Sửa chủ đề / phụ đề:', p?.topic||''); if(topic===null) return;
      await api('/notes/'+sel.id,{method:'PATCH', body:JSON.stringify({title:title.trim(), topic:topic.trim()})});
      await reloadDiagramPages(sel);
      await refreshCurrentView(); renderDiagram();
    }
  }catch(e){ setAppMsg(e.message); }
};

// Hidden native color picker for diagram node color changes
const nodeColorPicker = document.createElement('input');
nodeColorPicker.type = 'color';
nodeColorPicker.id = 'nodeColorPicker';
nodeColorPicker.style.position = 'fixed';
nodeColorPicker.style.left = '-9999px';
nodeColorPicker.style.top = '0';
nodeColorPicker.style.width = '1px';
nodeColorPicker.style.height = '1px';
nodeColorPicker.style.opacity = '0';
nodeColorPicker.style.pointerEvents = 'auto';
document.body.appendChild(nodeColorPicker);

function getDiagramNodeColor(sel){
  if(!sel) return '#3b82f6';
  if(sel.type==='workspace'){
    const w = state.workspaces.find(x=>x._id===sel.id);
    return w?.color || '#2563eb';
  }
  if(sel.type==='notebook'){
    const nb = state.notebooks.find(n=>n._id===sel.id);
    return nb?.color || '#7c3aed';
  }
  const pages = diagramPageList(sel);
  const p = pages.find(x=>x._id===sel.id) || (state.diagramNote && String(state.diagramNote._id)===String(sel.id) ? state.diagramNote : null);
  return p?.color || '#0ea5e9';
}

async function applyDiagramNodeColor(color){
  const sel = state.selectedDiagramNode;
  if(!sel){ setAppMsg('Chọn node để đổi màu.'); return; }
  try{
    if(sel.type==='workspace'){
      await api('/workspaces/'+sel.id,{method:'PATCH', body:JSON.stringify({color})});
      await loadWorkspaces(); renderWorkspaceNotebookSelectors();
      setDiagramSelected({type:'workspace', id:sel.id, label: state.workspaces.find(w=>w._id===sel.id)?.name || sel.label});
      renderDiagram();
      return;
    }
    if(sel.type==='notebook'){
      await api('/notebooks/'+sel.id,{method:'PATCH', body:JSON.stringify({color})});
      await loadNotebooks(); renderWorkspaceNotebookSelectors(); renderDiagram();
    } else {
      await api('/notes/'+sel.id,{method:'PATCH', body:JSON.stringify({color})});
      await reloadDiagramPages(sel);
      await refreshCurrentView(); renderDiagram();
    }
  }catch(e){ setAppMsg(e.message); }
}

nodeColorPicker.addEventListener('change', async (e)=>{
  const color = e.target.value;
  if(!color) return;
  await applyDiagramNodeColor(color);
});

$('colorNodeBtn').onclick = (e)=>{
  const sel = state.selectedDiagramNode;
  if(!sel){ setAppMsg('Chọn node để đổi màu.'); return; }
  const current = getDiagramNodeColor(sel);
  nodeColorPicker.value = /^#[0-9a-fA-F]{6}$/.test(current) ? current : '#3b82f6';
  const r = (e.currentTarget || $('colorNodeBtn')).getBoundingClientRect();
  nodeColorPicker.style.left = r.left + 'px';
  nodeColorPicker.style.top = r.bottom + 'px';
  if (typeof nodeColorPicker.showPicker === 'function') nodeColorPicker.showPicker();
  else nodeColorPicker.click();
};

$('deleteNodeBtn').onclick = async ()=>{
  const sel = state.selectedDiagramNode; if(!sel){ setAppMsg('Chọn node để xóa.'); return; }
  try{
    if(sel.type==='workspace'){ setAppMsg('Không xóa workspace từ sơ đồ.'); return; }
    if(sel.type==='notebook'){
      if(!confirm('Xóa notebook này? (các page bên trong sẽ bị chuyển vào thùng rác)')) return;
      await api('/notebooks/'+sel.id,{method:'DELETE'});
      delete state.expandedNotebooks[sel.id]; delete state.notebookPages[sel.id];
      state.selectedDiagramNode=null; setDiagramSelected(null);
      await loadNotebooks(); renderWorkspaceNotebookSelectors(); await refreshCurrentView(); renderDiagram();
    } else {
      if(!confirm('Xóa page này? (chuyển vào thùng rác)')) return;
      await api('/notes/'+sel.id,{method:'DELETE'});
      await loadNotebookPagesForDiagram(sel.notebookId);
      state.selectedDiagramNode=null; setDiagramSelected(null);
      await refreshCurrentView(); renderDiagram();
    }
  }catch(e){ setAppMsg(e.message); }
};


$('diagramBtn').onclick = async ()=>{
  try{
    await loadNotebooks();
    await loadWorkspacePagesForDiagram();
    renderWorkspaceNotebookSelectors();
    renderDiagram();
    $('diagramWrap').classList.remove('hidden');
  }catch(e){ setAppMsg(e.message); }
};
$('closeDiagramBtn').onclick = ()=> $('diagramWrap').classList.add('hidden');
// Mode switch with conversion
$('modeSelect').onchange = async ()=>{
  const note=selectedNote(); if(!note) return;
  const newMode=$('modeSelect').value;
  const oldMode=note.contentFormat||'html';
  if(newMode===oldMode){ applyModeUI(newMode); return; }
  state.loadingEditor=true;
  if(newMode==='markdown'){
    // html -> markdown
    const html = $('editor').innerHTML || '';
    $('markdownInput').value = turndown.turndown(html);
    renderMarkdownPreview();
  } else {
    // markdown -> html
    const md = $('markdownInput').value || '';
    $('editor').innerHTML = marked.parse(md);
  }
  applyModeUI(newMode);
  state.loadingEditor=false;
  note.contentFormat = newMode;
  scheduleSave(true); // save format + converted content
};

function getEditorPayload(){
  const mode=$('modeSelect').value;
  if(mode==='markdown') return { content: $('markdownInput').value, contentFormat:'markdown' };
  return { content: $('editor').innerHTML, contentFormat:'html' };
}
function scheduleSave(immediateFormat){ if(state.showTrash || state.loadingEditor) return; const note=selectedNote(); if(!note) return; $('saveStatus').textContent='Đang chờ lưu...'; clearTimeout(state.saveTimer); state.saveTimer=setTimeout(()=>doSave(), immediateFormat?200:700); }
function syncNoteInDiagramCaches(updated){
  if(!updated || !updated._id) return;
  const id = String(updated._id);
  const patch = (arr)=> Array.isArray(arr) ? arr.map(n=> String(n._id)===id ? ({...n, ...updated}) : n) : arr;
  Object.keys(state.notebookPages||{}).forEach(k=>{ state.notebookPages[k] = patch(state.notebookPages[k]); });
  if(Array.isArray(state.workspacePages)) state.workspacePages = patch(state.workspacePages);
  // also update selected diagram node label if it's this page
  if(state.selectedDiagramNode && state.selectedDiagramNode.type==='page' && String(state.selectedDiagramNode.id)===id){
    state.selectedDiagramNode = { ...state.selectedDiagramNode, label: updated.title || state.selectedDiagramNode.label };
  }
}
async function doSave(){ const note=selectedNote(); if(!note||state.showTrash) return; const payload={ title:$('titleInput').value, topic:$('topicInput').value, ...getEditorPayload() }; if(state.saving){ state.pendingSave=true; return; } state.saving=true; $('saveStatus').textContent='Đang lưu...'; try{ const data=await api('/notes/'+note._id,{method:'PATCH', body:JSON.stringify(payload)}); const updated=data.metadata; const idx=state.notes.findIndex(n=>n._id===note._id); if(idx>=0) state.notes[idx]=updated; if(state.diagramNote && String(state.diagramNote._id)===String(note._id)) state.diagramNote=updated; syncNoteInDiagramCaches(updated); $('saveStatus').textContent='Đã lưu'; renderList(); const sel=selectedNote(); if(sel) $('noteMeta').textContent=`Tạo: ${fmtTime(sel.createdAt)} • Sửa: ${fmtTime(sel.updatedAt)} • Định dạng: ${(sel.contentFormat||'html').toUpperCase()}`; if($('diagramWrap') && !$('diagramWrap').classList.contains('hidden')) renderDiagram(); }catch(e){ $('saveStatus').textContent='Lỗi lưu'; setAppMsg(e.message);} finally{ state.saving=false; if(state.pendingSave){ state.pendingSave=false; doSave(); } } }

$('titleInput').addEventListener('input', scheduleSave);
$('topicInput').addEventListener('input', scheduleSave);
$('editor').addEventListener('input', scheduleSave);
$('markdownInput').addEventListener('input', ()=>{ renderMarkdownPreview(); scheduleSave(); });

$('pinBtn').onclick = async ()=>{ const note=selectedNote(); if(!note) return; try{ const data=await api('/notes/'+note._id,{method:'PATCH', body:JSON.stringify({isPinned:!note.isPinned})}); state.selectedId=data.metadata._id; await refreshCurrentView(); state.selectedId=data.metadata._id; renderList(); renderEditor(); }catch(e){ setAppMsg(e.message);} };
$('deleteBtn').onclick = async ()=>{ const note=selectedNote(); if(!note) return; if(!confirm('Chuyển page này vào thùng rác?')) return; try{ await api('/notes/'+note._id,{method:'DELETE'}); state.selectedId=null; if(state.notes.length===1 && state.page>1) state.page--; await refreshCurrentView(); }catch(e){ setAppMsg(e.message);} };
$('restoreBtn').onclick = async ()=>{ const note=selectedNote(); if(!note) return; try{ await api('/notes/'+note._id+'/restore',{method:'POST'}); state.selectedId=null; if(state.trash.length===1 && state.page>1) state.page--; await refreshCurrentView(); }catch(e){ setAppMsg(e.message);} };
$('permanentDeleteBtn').onclick = async ()=>{ const note=selectedNote(); if(!note) return; if(!confirm('Xóa vĩnh viễn page này? Không thể khôi phục.')) return; try{ await api('/notes/'+note._id+'/permanent',{method:'DELETE'}); state.selectedId=null; if(state.trash.length===1 && state.page>1) state.page--; await refreshCurrentView(); }catch(e){ setAppMsg(e.message);} };

async function bootApp(){
  showApp(); setAppMsg('');
  try{
    await loadWorkspaces();
    // auto-create default workspace for convenience
    if(state.workspaces.length===0){
      const data=await api('/workspaces',{method:'POST', body:JSON.stringify({name:'Workspace của tôi'})});
      state.workspaces=[data.metadata]; state.workspaceId=data.metadata._id;
    } else {
      state.workspaceId = state.workspaces[0]._id;
    }
    await loadNotebooks();
    renderWorkspaceNotebookSelectors();
    await refreshCurrentView();
    if(!state.selectedId && state.notes[0]) { state.selectedId = state.notes[0]._id; renderList(); renderEditor(); }
  }catch(e){ if(e.status===401||e.status===403){ clearSession(); showAuth(); setAuthMsg('Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.'); return; } setAppMsg(e.message); }
}

loadSession(); renderAuthMode();
if(state.tokens && state.user) bootApp(); else showAuth();

  }, []);

  return <div dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}
