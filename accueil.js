// Page d'accueil : lance le jeu s'il est installé, sinon demande le mot de passe.
const $ = (id) => document.getElementById(id);
const play = () => location.replace('jeu/index.html');

async function startWorker() {
  await navigator.serviceWorker.register('sw.js');
  await navigator.serviceWorker.ready;
  if (navigator.serviceWorker.controller) return;
  await new Promise((resolve) => { navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true }); });
}

function say(text, isError) {
  $('message').textContent = text;
  $('message').classList.toggle('card__message--error', isError);
}

const ERRORS = {
  'mot de passe': 'Ce n’est pas le bon mot de passe.',
  appareil: 'Cet iPad doit être mis à jour (iPadOS 16.4 ou plus récent).',
  fichier: 'Le téléchargement est incomplet. Réessaie dans quelques minutes.',
};

async function open(event) {
  event.preventDefault();
  $('open').disabled = true;
  say('Ouverture du jeu…', false);
  try {
    await install(await latestVersion(), await makeKey($('password').value));
    play();
  } catch (error) {
    say(ERRORS[error.message] ?? 'Connexion impossible. Vérifie le réseau, puis réessaie.', true);
    $('open').disabled = false;
    $('password').select();
  }
}

(async () => {
  // `standalone` n'existe que sur iPad et iPhone : faux tant que le jeu est ouvert dans Safari
  const isInSafari = navigator.standalone === false;
  if (!isInSafari) {
    await startWorker();
    if (await recall('version')) {
      navigator.serviceWorker.controller.postMessage('update');
      return play();
    }
  }
  $('install').hidden = !isInSafari;
  $('form').hidden = isInSafari;
  $('gate').hidden = false;
  $('form').addEventListener('submit', open);
})();
