const messages = {
  "Cariño": [
    "Espero que hoy encuentres algún motivo sencillo para sonreír.",
    "Tienes una forma bonita de hacer que una conversación se sienta especial.",
    "A veces, conocer a alguien nuevo es uno de esos pequeños regalos inesperados.",
    "Ojalá nunca te falten personas que te hagan sentir valorada y escuchada.",
    "Hay detalles pequeños que pueden alegrar un día entero. Este es uno de ellos."
  ],
  "Amistad": [
    "Las mejores conversaciones empiezan sin tener que planear demasiado.",
    "Qué bonito es encontrar personas con quienes puedes ser tú misma.",
    "Una amistad bonita se construye con confianza, respeto y buenos momentos.",
    "Espero que este sea el comienzo de muchas conversaciones agradables.",
    "No hace falta conocerse de toda la vida para compartir un momento bonito."
  ],
  "Alegría": [
    "Que hoy te pase algo tan bonito que te saque una sonrisa inesperada.",
    "Nunca subestimes lo mucho que puede cambiar el día una pequeña alegría.",
    "Ojalá tengas un día lleno de momentos que valga la pena recordar.",
    "Que siempre encuentres razones para reír, incluso en los días normales.",
    "Tu sonrisa merece aparecer muchas veces, por motivos grandes o pequeños."
  ],
  "Sueños": [
    "Nunca dejes de imaginar todo lo bonito que todavía puedes vivir.",
    "Paso a paso también se llega a lugares increíbles.",
    "Ojalá la vida te sorprenda con oportunidades que te hagan ilusión.",
    "Que tus sueños siempre tengan un espacio en tus días.",
    "No hay prisa: cada persona florece a su propio ritmo."
  ],
  "Pequeñas cosas": [
    "A veces lo más bonito está en las cosas que parecen más simples.",
    "Una canción, una charla o una tarde tranquila pueden convertirse en recuerdos especiales.",
    "Los pequeños detalles también dicen mucho.",
    "Espero que encuentres belleza en esos instantes que pasan casi desapercibidos.",
    "Qué bonito es poder compartir un ratito agradable."
  ],
  "Admiración": [
    "Hay algo especial en las personas que transmiten tranquilidad siendo ellas mismas.",
    "Tu manera de ser merece ser apreciada, sin necesidad de cambiar nada.",
    "Es bonito descubrir poco a poco las cualidades de alguien.",
    "Hay personas que despiertan curiosidad por conocerlas un poquito más.",
    "Me parece bonito que existan personas con una esencia propia y auténtica."
  ]
};

const modal = document.getElementById('messageModal');
const answerModal = document.getElementById('answerModal');
const noteModal = document.getElementById('noteModal');
const modalCategory = document.getElementById('modalCategory');
const modalMessage = document.getElementById('modalMessage');
const modalFlower = document.getElementById('modalFlower');
const toast = document.getElementById('toast');
let currentCategory = 'Cariño';
let currentMessageIndex = -1;
let currentQuestion = '';
let audioContext = null;
let soundOn = false;

const flowerIcons = {
  "Cariño": "🌹", "Amistad": "🌷", "Alegría": "🌻",
  "Sueños": "💜", "Pequeñas cosas": "🌼", "Admiración": "🌸"
};

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2600);
}
function openModal(element) {
  element.classList.add('open');
  element.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}
function closeModal(element) {
  element.classList.remove('open');
  element.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}
document.querySelectorAll('.modal-close').forEach(button => {
  button.addEventListener('click', () => closeModal(button.closest('.modal-backdrop')));
});
document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
  backdrop.addEventListener('click', event => {
    if (event.target === backdrop) closeModal(backdrop);
  });
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') document.querySelectorAll('.modal-backdrop.open').forEach(closeModal);
});

function showFlowerMessage(category) {
  currentCategory = category;
  const list = messages[category] || messages.Cariño;
  let next = Math.floor(Math.random() * list.length);
  if (list.length > 1 && next === currentMessageIndex) next = (next + 1) % list.length;
  currentMessageIndex = next;
  modalCategory.textContent = category.toUpperCase() + ' · UN PEQUEÑO DETALLE';
  modalFlower.textContent = flowerIcons[category] || '✿';
  modalMessage.textContent = list[next];
  openModal(modal);
}
document.querySelectorAll('.flower').forEach(flower => {
  flower.addEventListener('click', () => showFlowerMessage(flower.dataset.type));
});
document.getElementById('modalNext').addEventListener('click', () => showFlowerMessage(currentCategory));
document.getElementById('surpriseButton').addEventListener('click', () => {
  const categories = Object.keys(messages);
  const category = categories[Math.floor(Math.random() * categories.length)];
  showFlowerMessage(category);
});

document.querySelectorAll('.answer-button').forEach(button => {
  button.addEventListener('click', () => {
    currentQuestion = button.dataset.question;
    document.getElementById('selectedQuestion').textContent = currentQuestion;
    document.getElementById('answerInput').value = '';
    openModal(answerModal);
    document.getElementById('answerInput').focus({ preventScroll: true });
  });
});
document.getElementById('noteButton').addEventListener('click', () => {
  document.getElementById('noteInput').value = '';
  openModal(noteModal);
});
document.getElementById('sendAnswer').addEventListener('click', () => {
  const answer = document.getElementById('answerInput').value.trim();
  if (!answer) return showToast('Escribe una respuesta antes de guardarla.');
  const answers = JSON.parse(localStorage.getItem('jardin_answers') || '[]');
  answers.push({ question: currentQuestion, answer, date: new Date().toISOString() });
  localStorage.setItem('jardin_answers', JSON.stringify(answers));
  closeModal(answerModal);
  showToast('Tu respuesta quedó guardada en este dispositivo. ♡');
});
document.getElementById('sendNote').addEventListener('click', () => {
  const note = document.getElementById('noteInput').value.trim();
  if (!note) return showToast('Escribe una notita antes de enviarla.');
  const notes = JSON.parse(localStorage.getItem('jardin_notes') || '[]');
  notes.push({ message: note, date: new Date().toISOString() });
  localStorage.setItem('jardin_notes', JSON.stringify(notes));
  closeModal(noteModal);
  showToast('Tu notita quedó guardada en este dispositivo. ♡');
});

// Ambiente sonoro suave, generado localmente y activado solo si la persona lo solicita.
function playSoftTone() {
  if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
  if (audioContext.state === 'suspended') audioContext.resume();
  const now = audioContext.currentTime;
  [523.25, 659.25, 783.99].forEach((frequency, index) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, now + index * 0.12);
    gain.gain.exponentialRampToValueAtTime(0.035, now + index * 0.12 + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.12 + 0.65);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(now + index * 0.12);
    oscillator.stop(now + index * 0.12 + 0.7);
  });
}
document.getElementById('soundToggle').addEventListener('click', () => {
  soundOn = !soundOn;
  document.getElementById('soundToggle').setAttribute('aria-pressed', String(soundOn));
  document.getElementById('soundIcon').textContent = soundOn ? '♫' : '♪';
  document.getElementById('soundText').textContent = soundOn ? 'Sonido activado' : 'Sonido apagado';
  if (soundOn) playSoftTone();
});

// Pequeñas luciérnagas decorativas: cantidad limitada para mantener la página ligera.
const fireflies = document.querySelector('.fireflies');
for (let i = 0; i < 18; i++) {
  const dot = document.createElement('span');
  dot.style.left = `${(i * 47 + 13) % 100}%`;
  dot.style.top = `${(i * 61 + 8) % 95}%`;
  dot.style.animationDelay = `${(i % 7) * -0.45}s`;
  fireflies.appendChild(dot);
}
