const canvas = document.getElementById('simCanvas');
const ctx = canvas.getContext('2d');

const mass1Input = document.getElementById('mass1');
const pos1Input = document.getElementById('pos1');
const mass2Input = document.getElementById('mass2');
const pos2Input = document.getElementById('pos2');

const mass1Num = document.getElementById('mass1Num');
const pos1Num = document.getElementById('pos1Num');
const mass2Num = document.getElementById('mass2Num');
const pos2Num = document.getElementById('pos2Num');

const statusBanner = document.getElementById('statusBanner');
const calcCom = document.getElementById('calcCom');
const calcTorque = document.getElementById('calcTorque');

const btnBalance = document.getElementById('btnBalance');
const btnReset = document.getElementById('btnReset');

const CM_TO_PX = 1.65;
const BOARD_HALF_CM = 210;
const MAX_ANGLE_RAD = (16 * Math.PI) / 180;
const PIVOT_X = canvas.width / 2;
const PIVOT_Y = 275;

let currentAngle = 0;

function linkInputs(rangeEl, numberEl, defaultValue) {
  const min = parseFloat(rangeEl.min);
  const max = parseFloat(rangeEl.max);

  rangeEl.addEventListener('input', () => {
    numberEl.value = rangeEl.value;
  });

  numberEl.addEventListener('input', () => {
    const val = parseFloat(numberEl.value);
    if (!Number.isNaN(val)) {
      rangeEl.value = Math.min(max, Math.max(min, val));
    }
  });

  const clampAndCommit = () => {
    let val = parseFloat(numberEl.value);
    if (Number.isNaN(val)) {
      val = defaultValue;
    }
    val = Math.min(max, Math.max(min, val));
    numberEl.value = val;
    rangeEl.value = val;
  };

  numberEl.addEventListener('change', clampAndCommit);
  numberEl.addEventListener('blur', clampAndCommit);
}

function setPairValue(rangeEl, numberEl, value) {
  rangeEl.value = value;
  numberEl.value = value;
}

linkInputs(mass1Input, mass1Num, 40);
linkInputs(pos1Input, pos1Num, 120);
linkInputs(mass2Input, mass2Num, 60);
linkInputs(pos2Input, pos2Num, 80);

function getInputs() {
  const m1Raw = parseFloat(mass1Num.value);
  const d1Raw = parseFloat(pos1Num.value);
  const m2Raw = parseFloat(mass2Num.value);
  const d2Raw = parseFloat(pos2Num.value);

  return {
    m1: Number.isNaN(m1Raw) ? parseFloat(mass1Input.value) : m1Raw,
    d1: Number.isNaN(d1Raw) ? parseFloat(pos1Input.value) : d1Raw,
    m2: Number.isNaN(m2Raw) ? parseFloat(mass2Input.value) : m2Raw,
    d2: Number.isNaN(d2Raw) ? parseFloat(pos2Input.value) : d2Raw,
  };
}

function updateAnalysis() {
  const { m1, d1, m2, d2 } = getInputs();

  const x1 = -d1;
  const x2 = d2;

  const numCom = m1 * x1 + m2 * x2;
  const denCom = m1 + m2;
  const xCom = numCom / denCom;

  const torqueLeft = m1 * d1;
  const torqueRight = m2 * d2;
  const diff = torqueRight - torqueLeft;

  calcCom.textContent =
    `Cara: x_pm = [(${m1} × ${x1}) + (${m2} × ${x2})] ÷ (${m1} + ${m2}) = (${numCom}) ÷ (${denCom}) → Hasil: ${xCom.toFixed(2)} cm`;

  calcTorque.textContent =
    `Cara: τ kiri = ${m1} × ${d1} dan τ kanan = ${m2} × ${d2} → Hasil: τ kiri = ${torqueLeft} kg·cm | τ kanan = ${torqueRight} kg·cm`;

  let targetAngle = 0;
  if (Math.abs(diff) < 1) {
    targetAngle = 0;
    statusBanner.textContent = 'Status: SEIMBANG (Momen gaya kiri dan kanan sama)';
    statusBanner.className = 'status-banner status-balanced';
  } else if (diff < 0) {
    const ratio = Math.min(Math.abs(diff) / 4000, 1);
    targetAngle = -MAX_ANGLE_RAD * Math.max(0.35, ratio);
    statusBanner.textContent = 'Status: MIRING KE KIRI (Momen gaya kiri lebih besar)';
    statusBanner.className = 'status-banner status-left';
  } else {
    const ratio = Math.min(Math.abs(diff) / 4000, 1);
    targetAngle = MAX_ANGLE_RAD * Math.max(0.35, ratio);
    statusBanner.textContent = 'Status: MIRING KE KANAN (Momen gaya kanan lebih besar)';
    statusBanner.className = 'status-banner status-right';
  }

  return { m1, d1, m2, d2, xCom, targetAngle };
}

function drawCloud(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.arc(18, -6, 24, 0, Math.PI * 2);
  ctx.arc(40, 0, 19, 0, Math.PI * 2);
  ctx.arc(18, 8, 18, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawTree(ctx, x, groundY, scale) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);

  ctx.fillStyle = '#78350f';
  ctx.fillRect(-5, -24, 10, 24);

  ctx.fillStyle = '#15803d';
  ctx.beginPath();
  ctx.moveTo(0, -76);
  ctx.lineTo(-26, -38);
  ctx.lineTo(26, -38);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#16a34a';
  ctx.beginPath();
  ctx.moveTo(0, -56);
  ctx.lineTo(-30, -20);
  ctx.lineTo(30, -20);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawBackgroundScenery(ctx) {
  const groundY = 343;

  const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
  skyGrad.addColorStop(0, '#bae6fd');
  skyGrad.addColorStop(1, '#f0f9ff');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, canvas.width, groundY);

  drawCloud(ctx, 85, 72, 0.95);
  drawCloud(ctx, 290, 52, 0.75);
  drawCloud(ctx, 560, 78, 1.05);
  drawCloud(ctx, 735, 56, 0.8);

  ctx.fillStyle = '#bbf7d0';
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.quadraticCurveTo(180, 255, 380, groundY);
  ctx.quadraticCurveTo(620, 240, canvas.width, groundY);
  ctx.closePath();
  ctx.fill();

  drawTree(ctx, 68, groundY, 0.95);
  drawTree(ctx, 125, groundY, 0.72);
  drawTree(ctx, 735, groundY, 0.78);
  drawTree(ctx, 795, groundY, 1.0);

  ctx.fillStyle = '#86efac';
  ctx.fillRect(0, groundY, canvas.width, canvas.height - groundY);
  ctx.strokeStyle = '#22c55e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.lineTo(canvas.width, groundY);
  ctx.stroke();
}

function drawHumanCharacter(ctx, boardX, boardTopY, mass, primaryColor, label) {
  const scale = 0.62 + (mass / 100) * 0.83;
  const widthScale = 0.60 + (mass / 100) * 0.95;

  ctx.save();
  ctx.translate(boardX, boardTopY);

  const torsoHeight = 46 * scale;
  const torsoWidth = 22 * widthScale;
  const headRadius = 11 * scale;
  const legLength = 30 * scale;

  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = Math.max(3, 5 * widthScale);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.lineTo(label === 'm1' ? legLength * 0.7 : -legLength * 0.7, -4);
  ctx.lineTo(label === 'm1' ? legLength * 0.7 : -legLength * 0.7, 12 * scale);
  ctx.stroke();

  ctx.fillStyle = primaryColor;
  ctx.beginPath();
  ctx.roundRect(-torsoWidth / 2, -torsoHeight - 2, torsoWidth, torsoHeight, 6 * scale);
  ctx.fill();

  ctx.strokeStyle = primaryColor;
  ctx.lineWidth = Math.max(3, 4.5 * widthScale);
  ctx.beginPath();
  ctx.moveTo(0, -torsoHeight + 10 * scale);
  ctx.lineTo(label === 'm1' ? 16 * scale : -16 * scale, -14 * scale);
  ctx.stroke();

  const headCenterY = -torsoHeight - headRadius - 4;
  ctx.fillStyle = '#fde68a';
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, headCenterY, headRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const localComY = -torsoHeight * 0.42;
  ctx.fillStyle = '#9333ea';
  ctx.beginPath();
  ctx.arc(0, localComY, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${mass} kg`, 0, headCenterY - headRadius - 8);

  ctx.restore();
}

function drawScene() {
  const { m1, d1, m2, d2, xCom, targetAngle } = updateAnalysis();

  currentAngle += (targetAngle - currentAngle) * 0.1;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBackgroundScenery(ctx);

  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.moveTo(PIVOT_X, PIVOT_Y);
  ctx.lineTo(PIVOT_X - 28, 343);
  ctx.lineTo(PIVOT_X + 28, 343);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.translate(PIVOT_X, PIVOT_Y);
  ctx.rotate(currentAngle);

  const boardHalfPx = BOARD_HALF_CM * CM_TO_PX;
  const boardThickness = 14;

  ctx.fillStyle = '#b45309';
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-boardHalfPx, -boardThickness / 2, boardHalfPx * 2, boardThickness, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fef3c7';
  ctx.font = '10px monospace';
  ctx.textAlign = 'center';
  for (let cm = -200; cm <= 200; cm += 20) {
    const px = cm * CM_TO_PX;
    ctx.fillRect(px - 0.5, -boardThickness / 2, 1, cm % 40 === 0 ? 7 : 4);
    if (cm !== 0 && cm % 40 === 0) {
      ctx.fillText(`${Math.abs(cm)}`, px, boardThickness / 2 + 13);
    }
  }

  const x1Px = -d1 * CM_TO_PX;
  const x2Px = d2 * CM_TO_PX;
  drawHumanCharacter(ctx, x1Px, -boardThickness / 2, m1, '#2563eb', 'm1');
  drawHumanCharacter(ctx, x2Px, -boardThickness / 2, m2, '#dc2626', 'm2');

  const comPx = xCom * CM_TO_PX;
  ctx.fillStyle = '#d97706';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(comPx, 0, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#b45309';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText(`x_pm (${xCom.toFixed(1)} cm)`, comPx, 28);

  ctx.restore();

  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(PIVOT_X, PIVOT_Y, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = 'rgba(51, 65, 85, 0.45)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(PIVOT_X, 60);
  ctx.lineTo(PIVOT_X, 343);
  ctx.stroke();
  ctx.setLineDash([]);

  requestAnimationFrame(drawScene);
}

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function roundTo2(num) {
  return Math.round(num * 100) / 100;
}

btnBalance.addEventListener('click', () => {
  const { m1, d1, m2 } = getInputs();
  const minPos = parseFloat(pos1Input.min); // 20
  const maxPos = parseFloat(pos1Input.max); // 200

  // Rumus keseimbangan: m1 * d1 = m2 * d2  =>  d2 = (m1 * d1) / m2
  let idealD2 = (m1 * d1) / m2;

  if (idealD2 > maxPos) {
    // Jika d2 melewati batas maksimum, pasang d2 di batas max lalu sesuaikan d1
    idealD2 = maxPos;
    const idealD1 = clamp((m2 * idealD2) / m1, minPos, maxPos);
    setPairValue(pos1Input, pos1Num, roundTo2(idealD1));
  } else if (idealD2 < minPos) {
    // Jika d2 di bawah batas minimum, pasang d2 di batas min lalu sesuaikan d1
    idealD2 = minPos;
    const idealD1 = clamp((m2 * idealD2) / m1, minPos, maxPos);
    setPairValue(pos1Input, pos1Num, roundTo2(idealD1));
  }

  setPairValue(pos2Input, pos2Num, roundTo2(idealD2));
});

btnReset.addEventListener('click', () => {
  setPairValue(mass1Input, mass1Num, 40);
  setPairValue(pos1Input, pos1Num, 120);
  setPairValue(mass2Input, mass2Num, 60);
  setPairValue(pos2Input, pos2Num, 80);
});

requestAnimationFrame(drawScene);