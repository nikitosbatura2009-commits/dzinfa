const audio = document.querySelector('#audio');
const play = document.querySelector('#play');
const seek = document.querySelector('#seek');
const volume = document.querySelector('#volume');
const song = document.querySelector('#song');
let tracks = [];
let index = 0;
function shuffle(previous) {
  for (let i = tracks.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tracks[i], tracks[j]] = [tracks[j], tracks[i]];
  }
  if (tracks.length > 1 && tracks[0] === previous) {
    [tracks[0], tracks[1]] = [tracks[1], tracks[0]];
  }
}
async function start() {
  try { await audio.play(); }
  catch (error) {
    if (error.name !== 'NotAllowedError' && error.name !== 'AbortError') song.textContent = 'Не удалось воспроизвести трек';
  }
}
function selectTrack(position) {
  index = (position + tracks.length) % tracks.length;
  const file = tracks[index];
  song.textContent = file.replace(/\.[^.]+$/, '').replace(/^Кишлак\s*(?:-\s*)?/, '');
  audio.src = 'music/' + encodeURIComponent(file);
  seek.value = 0;
  start();
}
play.onclick = () => audio.paused ? start() : audio.pause();
for (const event of ['play','pause']) audio.addEventListener(event, () => {
  play.textContent = audio.paused ? '▶' : 'Ⅱ';
  play.setAttribute('aria-label',audio.paused ? 'Воспроизвести' : 'Пауза');
});
document.querySelector('#prev').onclick = () => selectTrack(index-1);
document.querySelector('#next').onclick = audio.onended = () => {
  if (index + 1 < tracks.length) return selectTrack(index + 1);
  shuffle(tracks[index]);
  selectTrack(0);
};
audio.volume = Number(volume.value);
volume.oninput = () => audio.volume = Number(volume.value);
const card = document.querySelector('.music-card');
for (const event of ['playing','pause','waiting','ended','emptied','error']) {
  audio.addEventListener(event, () => card.classList.toggle('spinning', event === 'playing'));
}
function formatTime(seconds) {
  const whole = Math.floor(seconds);
  return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0');
}
function updateTimeline() {
  const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
  seek.disabled = !duration;
  seek.value = duration ? 100 * audio.currentTime / duration : 0;
  document.querySelector('#elapsed').textContent = formatTime(audio.currentTime);
  document.querySelector('#total').textContent = formatTime(duration);
  seek.setAttribute('aria-valuetext', formatTime(audio.currentTime) + ' из ' + formatTime(duration));
}
for (const event of ['timeupdate','durationchange','emptied']) audio.addEventListener(event, updateTimeline);
seek.oninput = () => {
  if (Number.isFinite(audio.duration)) audio.currentTime = audio.duration * Number(seek.value) / 100;
  updateTimeline();
};
fetch('music/playlist.json').then(response => response.json()).then(files => {
  tracks = files;
  shuffle();
  if (!tracks.length) return;
  document.querySelectorAll('.music-card :disabled').forEach(control => control.disabled=false);
  selectTrack(0);
}).catch(() => song.textContent = 'Не удалось загрузить плейлист');
