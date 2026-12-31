// The account of the player: optional, and only in a version built with the address of a Supabase project (.env.example).
import type { Cloud } from './cloud.ts';
import { clearLocal } from './save.ts';
import { isBehind, sync, unlink } from './sync.ts';

const URL = import.meta.env.VITE_SUPABASE_URL as string | undefined, KEY = import.meta.env.VITE_SUPABASE_KEY as string | undefined;
/** The game waits this long for the progress of other devices, and then opens with what it has. */
const PATIENCE = 4000;
/** Between one save in the account and the next, during a game. */
const EVERY = 60e3;

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

/** Shows the button of the account and brings the progress down, before the game reads it. Never fails: without internet the game opens all the same. */
export async function openAccount() {
  if (!URL || !KEY) return;
  const came = /[#&](access_token|error_code)=/.exec(location.hash)?.[1]; // the client clears the address
  try {
    const { connect } = await import('./cloud.ts');
    await setUp(connect(URL, KEY), came);
  } catch (error) { console.warn('The account is not available', error); }
}

const SAY: Record<string, string> = {
  invalid_credentials: 'E-mail ou senha não conferem.', email_not_confirmed: 'Falta confirmar o e-mail: abra o link que enviamos.',
  weak_password: 'Escolha uma senha mais difícil de adivinhar.', same_password: 'Essa já é a sua senha.',
  over_email_send_rate_limit: 'Já enviamos um e-mail há pouco. Espere um minuto e tente de novo.', over_request_rate_limit: 'Muitas tentativas. Espere alguns minutos.',
  email_address_invalid: 'Confira o e-mail.', validation_failed: 'Confira o e-mail.', signup_disabled: 'No momento não dá para criar contas.',
  reauthentication_needed: 'Por segurança, saia, entre de novo e tente outra vez.',
};
const explain = (error: unknown) => SAY[(error as { code?: string })?.code ?? ''] ?? (navigator.onLine ? 'Não deu certo. Tente de novo daqui a pouco.' : 'Sem internet. O jogo continua guardando tudo neste aparelho.');

async function setUp({ auth, store, erase }: Cloud, came?: string) {
  const dialog = $<HTMLDialogElement>('account'), form = $<HTMLFormElement>('account-form'), email = $<HTMLInputElement>('account-email'), password = $<HTMLInputElement>('account-password');
  const agree = $<HTMLInputElement>('account-agree'), status = $('account-status'), open = $<HTMLButtonElement>('open-account');
  let user: { id: string; email?: string } | null = null, creating = false, child = false, busy = false, starting = true;

  function draw() {
    open.textContent = user ? 'Conta' : 'Entrar';
    form.hidden = !!user;
    $('account-mine').hidden = !user;
    $('account-who').textContent = user?.email ?? '';
    $('account-enter').setAttribute('aria-pressed', String(!creating));
    $('account-create').setAttribute('aria-pressed', String(creating));
    $('account-whose').hidden = !creating;
    $('account-me').setAttribute('aria-pressed', String(!child));
    $('account-child').setAttribute('aria-pressed', String(child));
    $('account-about').textContent = !creating ? 'Continue de onde parou, em qualquer aparelho. Esqueceu a senha? Entre pelo link e escolha outra.'
      : child ? 'Chame quem cuida de você para preencher esta parte. Depois é só jogar: este aparelho continua na conta, sem pedir e-mail nem senha.'
      : 'É de graça e opcional. O que você já jogou neste aparelho vai junto.';
    $('account-promise').textContent = child ? 'Sou o pai, a mãe ou o responsável, tenho 18 anos ou mais, o e-mail é meu e eu autorizo esta conta.' : 'Tenho 18 anos ou mais.';
    $('account-adult').hidden = !creating;
    agree.required = creating;
    password.autocomplete = creating ? 'new-password' : 'current-password';
    $('account-go').textContent = creating ? 'Criar conta' : 'Entrar';
  }

  // One at a time: two together would read the same account and add the same coins.
  let queue: Promise<unknown> = Promise.resolve();
  const meet = (apply: () => boolean) => {
    const next = queue.then(() => (user ? sync(user.id, store(user.id), apply) : false));
    queue = next.catch(() => {});
    return next;
  };
  /** Runs one request of the panel, with the buttons waiting and the error in words. */
  async function run(work: () => Promise<string | void>) {
    if (busy) return;
    busy = true;
    dialog.setAttribute('aria-busy', 'true');
    status.textContent = 'Um momento…';
    try { status.textContent = (await work()) ?? ''; } catch (error) {
      console.warn(error);
      status.textContent = explain(error);
    }
    status.scrollIntoView({ block: 'nearest' }); // a phone lying down shows only part of the panel
    busy = false;
    dialog.removeAttribute('aria-busy');
  }
  const check = ({ error }: { error: unknown }) => { if (error) throw error; };
  /** responsavel: an adult made the account for a child. Nothing about the child is kept. */
  const home = `${location.origin}/`, consent = () => ({ responsavel: child, autorizado_em: new Date().toISOString() });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    run(async () => {
      if (password.value.length < 8) return 'A senha precisa de pelo menos 8 caracteres.';
      const who = { email: email.value.trim(), password: password.value };
      if (creating) {
        const made = await auth.signUp({ ...who, options: { emailRedirectTo: home, data: consent() } });
        check(made);
        // The answer is the same for an e-mail that already has an account, so that nobody finds out who plays.
        if (!made.data.session) { password.value = ''; return 'Quase lá! Abra o link que enviamos ao e-mail. Se não chegar, talvez ele já tenha conta: tente entrar.'; }
      } else check(await auth.signInWithPassword(who));
      await arrive();
    });
  });
  $('account-link').addEventListener('click', () => {
    if (!email.reportValidity() || (creating && !agree.reportValidity())) return;
    run(async () => {
      const { error } = await auth.signInWithOtp({ email: email.value.trim(), options: { emailRedirectTo: home, shouldCreateUser: creating, data: creating ? consent() : undefined } });
      if (error && error.code !== 'otp_disabled' && error.code !== 'user_not_found') throw error; // otp_disabled: nobody has this e-mail, and that is not told
      return creating ? 'Enviamos um link. Abra o e-mail para entrar.' : 'Se este e-mail tem conta, o link está a caminho. Abra o e-mail para entrar.';
    });
  });
  for (const id of ['account-enter', 'account-create']) $(id).addEventListener('click', () => { creating = id === 'account-create'; status.textContent = ''; draw(); });

  for (const id of ['account-me', 'account-child']) $(id).addEventListener('click', () => { child = id === 'account-child'; agree.checked = false; draw(); }); // each one promises something else
  $('account-without').addEventListener('click', () => { dialog.close(); $('play').click(); });

  /** After entering: the game loads again, with the progress of both sides together. */
  async function arrive() {
    user = (await auth.getSession()).data.session?.user ?? null;
    draw();
    await meet(() => true);
    location.reload();
  }
  const fresh = $<HTMLInputElement>('account-new-password');
  $('account-new').addEventListener('submit', (e) => {
    e.preventDefault();
    run(async () => { check(await auth.updateUser({ password: fresh.value })); fresh.value = ''; return 'Senha salva.'; });
  });
  $('account-leave').addEventListener('click', () => run(async () => {
    await meet(() => false);
    if (isBehind()) return 'Seu progresso ainda não foi todo para a conta. Tente de novo.';
    check(await auth.signOut({ scope: 'local' }));
    user = null;
    // The next player of this device starts from nothing; this one finds everything in the account.
    clearLocal();
    unlink();
    location.reload();
  }));
  $('account-delete').addEventListener('click', () => {
    if (!confirm('Apagar a conta e o progresso guardado nela? Não dá para desfazer. O que está neste aparelho continua aqui.')) return;
    run(async () => {
      await queue;
      await erase();
      user = null;
      unlink();
      await auth.signOut({ scope: 'local' }).catch(() => {});
      location.reload();
    });
  });

  open.addEventListener('click', () => { status.textContent = ''; draw(); dialog.showModal(); });
  $('close-account').addEventListener('click', () => dialog.close());

  // Takes the session of the link in the address, when there is one.
  const session = auth.getSession().then(({ data }) => { user = data.session?.user ?? null; return meet(() => starting); }); // the player is known even without internet
  await Promise.race([session.catch((error) => console.warn(error)), new Promise((done) => setTimeout(done, navigator.onLine ? PATIENCE : 300))]);
  starting = false;
  draw();
  open.hidden = false;
  if (came) {
    status.textContent = user ? 'Você entrou! Se quiser, crie uma senha para as próximas vezes.' : 'Este link não vale mais. Peça outro.';
    dialog.showModal();
  }
  auth.onAuthStateChange((_, now) => { user = now?.user ?? null; if (!busy) draw(); });

  const save = () => { if (user && !busy && navigator.onLine && isBehind()) meet(() => false).catch((error) => console.warn(error)); };
  setInterval(save, EVERY);
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
  new MutationObserver(save).observe($('menu'), { attributeFilter: ['hidden'] });
}
