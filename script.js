const pages=document.querySelectorAll('.page');
document.querySelectorAll('nav a').forEach(link=>{
  link.addEventListener('click',e=>{
    e.preventDefault();
    pages.forEach(p=>p.classList.remove('active'));
    document.getElementById(link.dataset.page).classList.add('active');
  });
});

document.getElementById('toggleMode').onclick=()=>document.body.classList.toggle('dark');

const LS_USERS='gdhor_users', LS_SES='gdhor_ses';
const getUsers=()=>JSON.parse(localStorage.getItem(LS_USERS)||'{}');
const saveUsers=o=>localStorage.setItem(LS_USERS,JSON.stringify(o));
const getSession=()=>localStorage.getItem(LS_SES);
const setSession=u=>{localStorage.setItem(LS_SES,u);updateUI();}
const clearSession=()=>{localStorage.removeItem(LS_SES);updateUI();}

document.getElementById('btnRegister').onclick=()=>{
  const u=document.getElementById('regUser').value.trim();
  const e=document.getElementById('regEmail').value.trim();
  const p=document.getElementById('regPass').value;
  if(!u||!p)return alert('Completa usuario y contraseña');
  const users=getUsers();if(users[u])return alert('Usuario existente');
  users[u]={user:u,email:e,password:p,prefs:null,schedule:null};saveUsers(users);
  alert('Cuenta creada correctamente.');
}

document.getElementById('btnLogin').onclick=()=>{
  const u=document.getElementById('loginUser').value.trim();
  const p=document.getElementById('loginPass').value;
  const users=getUsers();
  const key=Object.keys(users).find(k=>k===u||users[k].email===u);
  if(!key||users[key].password!==p)return alert('Credenciales incorrectas');
  setSession(key);alert('Inicio de sesión correcto.');generateTable();
}

document.getElementById('logoutBtn').onclick=()=>{clearSession();alert('Sesión cerrada.');}

function updateUI(){
  const s=getSession();
  const auth=document.getElementById('authArea');
  const prefs=document.getElementById('prefsArea');
  const table=document.getElementById('tableArea');
  if(s){
    auth.classList.add('hidden');
    prefs.classList.remove('hidden');
    table.classList.remove('hidden');
    document.getElementById('welcomeMsg').textContent='Bienvenido '+s;
  }else{
    auth.classList.remove('hidden');
    prefs.classList.add('hidden');
    table.classList.add('hidden');
  }
}
updateUI();

const applyPrefsBtn=document.getElementById('applyPrefs');
applyPrefsBtn.onclick=()=>{
  const s=getSession();if(!s)return alert('Inicia sesión');
  const works=document.getElementById('worksSelect').value;
  const shift=document.getElementById('shiftSelect').value;
  const career=document.getElementById('careerSelect').value;
  const prefs={works,shift,career,rows:+document.getElementById('rows').value,
    font:document.getElementById('fontSelect').value,fontSize:document.getElementById('fontSize').value};
  const users=getUsers();users[s].prefs=prefs;
  const file=document.getElementById('bgImage').files[0];
  if(file){
    const reader=new FileReader();
    reader.onload=e=>{
      users[s].prefs.bg=e.target.result;
      saveUsers(users);
      applyPrefs(prefs);
      generateTable();
    };
    reader.readAsDataURL(file);
  }else{
    saveUsers(users);
    applyPrefs(prefs);
    generateTable();
  }
  alert('Preferencias guardadas.');
}

function applyPrefs(p){
  const wrap=document.getElementById('scheduleWrap');
  wrap.style.fontFamily=p.font;
  wrap.style.fontSize=p.fontSize+'px';
  wrap.style.backgroundImage=p.bg?`url(${p.bg})`:'';
  wrap.style.backgroundSize='cover';
}

function generateTable(){
  const s=getSession();if(!s)return;
  const users=getUsers();const prefs=users[s].prefs||{};
  const rows=prefs.rows||6;const tbody=document.querySelector('#scheduleTable tbody');
  const thead=document.querySelector('#scheduleTable thead');
  thead.innerHTML=`<tr><th>Hora</th><th>Lunes</th><th>Martes</th><th>Miércoles</th><th>Jueves</th><th>Viernes</th><th>Sábado</th></tr>`;
  tbody.innerHTML='';
  for(let i=0;i<rows;i++){
    const tr=document.createElement('tr');
    for(let j=0;j<7;j++){
      const td=document.createElement('td');
      if(j===0)td.textContent=`${7+i}:00 - ${8+i}:00`;else td.contentEditable=true;
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
  }
  applyPrefs(prefs);
}

document.getElementById('generate').onclick=generateTable;

document.getElementById('saveSchedule').onclick=()=>{
  const s=getSession();if(!s)return;
  const users=getUsers();users[s].schedule=document.getElementById('scheduleWrap').innerHTML;saveUsers(users);
  alert('Horario guardado.');
}

document.getElementById('exportPNG').onclick=async()=>{
  const node=document.getElementById('scheduleWrap');
  const canvas=await html2canvas(node,{scale:2,backgroundColor:'#fff'});
  const a=document.createElement('a');
  a.href=canvas.toDataURL();a.download='horario.png';a.click();
}

document.getElementById('exportPDF').onclick=async()=>{
  const node=document.getElementById('scheduleWrap');
  const canvas=await html2canvas(node,{scale:2,backgroundColor:'#fff'});
  const pdf=new window.jspdf.jsPDF('landscape','pt','a4');
  pdf.addImage(canvas.toDataURL('image/png'),'PNG',20,20,800,0);
  pdf.save('horario.pdf');
}
