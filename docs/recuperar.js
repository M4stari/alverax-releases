(()=>{
  const cfg=window.ALVERAX_CFG||{},msg=document.getElementById('msg'),form=document.getElementById('form'),button=document.getElementById('salvar');
  const hash=new URLSearchParams(location.hash.slice(1));
  const token=hash.get('access_token')||'';
  const type=hash.get('type')||'';
  const authError=hash.get('error_description')||new URLSearchParams(location.search).get('error_description')||'';
  const say=(text,ok=false)=>{msg.textContent=text;msg.classList.toggle('ok',ok)};
  if(authError){history.replaceState(null,'',location.pathname+location.search);say('Este link não pôde ser validado. Solicite um novo link de recuperação.');return}
  if(!cfg.supabaseUrl||!cfg.supabaseKey||!token||type!=='recovery'){
    history.replaceState(null,'',location.pathname+location.search);
    say('Link inválido ou expirado. Solicite um novo link de recuperação.');return;
  }
  history.replaceState(null,'',location.pathname+location.search);
  form.hidden=false;msg.textContent='';
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    const password=document.getElementById('senha').value,confirm=document.getElementById('confirmar').value;
    if(password.length<8)return say('A senha precisa ter pelo menos 8 caracteres.');
    if(password!==confirm)return say('As senhas não coincidem.');
    button.disabled=true;button.textContent='Salvando…';say('');
    try{
      const response=await fetch(cfg.supabaseUrl.replace(/\/$/,'')+'/auth/v1/user',{method:'PUT',headers:{apikey:cfg.supabaseKey,Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({password})});
      if(!response.ok){let body={};try{body=await response.json()}catch{};throw new Error(body.message||body.msg||body.error_description||'Não foi possível atualizar a senha.');}
      say('Senha atualizada. Você já pode entrar no painel administrativo.',true);form.reset();form.hidden=true;
    }catch(error){say(error.message||'Falha ao atualizar a senha. Solicite um novo link.');button.disabled=false;button.textContent='Salvar nova senha';}
  });
})();
