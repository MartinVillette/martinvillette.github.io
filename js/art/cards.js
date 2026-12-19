import { TAU } from '../core/config.js';
import { hash } from '../core/util.js';

const cardArt = {
  robot(g, W, H, f, R) {
    f('#c8955a', () => R(170, 170, 140, 125));
    f('#d6a56a', () => R(192, 92, 96, 78));
    f('#c8955a', () => {
      R(132, 182, 34, 86);
      R(314, 182, 34, 86);
    });
    f('#b9824a', () => {
      R(192, 292, 34, 46);
      R(254, 292, 34, 46);
    });
    f('#efe1bb', () => R(170, 214, 140, 14, 2));
    f('#ffffff', () => {
      g.arc(222, 128, 13, 0, TAU);
      g.moveTo(271, 128);
      g.arc(258, 128, 13, 0, TAU);
    });
    f('#2a2733', () => {
      g.arc(224, 130, 6, 0, TAU);
      g.moveTo(266, 130);
      g.arc(260, 130, 6, 0, TAU);
    });
    g.strokeStyle = '#2a2733';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(240, 92);
    g.lineTo(240, 66);
    g.stroke();
    f('#e5482f', () => g.arc(240, 60, 9, 0, TAU));
  },
  house(g, W, H, f, R) {
    f('#ffd36e', () => g.arc(380, 80, 34, 0, TAU));
    f('#f4e9d8', () => R(150, 170, 170, 140, 2));
    f('#d9534f', () => {
      g.moveTo(130, 178);
      g.lineTo(235, 98);
      g.lineTo(340, 178);
      g.closePath();
    });
    f('#6b4a3a', () => R(218, 236, 36, 74, 2));
    f('#fff3c4', () => {
      R(168, 204, 38, 34, 2);
      R(266, 204, 38, 34, 2);
    });
    f('#3f8a4f', () => {
      g.moveTo(66, 310);
      g.lineTo(102, 170);
      g.lineTo(138, 310);
      g.closePath();
    });
  },
  pendulum(g, W, H, f, R) {
    g.save();
    g.strokeStyle = '#e5482f';
    g.globalAlpha = 0.5;
    g.lineWidth = 1.6;
    g.beginPath();
    for (let i = 0; i <= 900; i++) {
      const t = i * 0.03;
      const x = 240 + 120 * Math.sin(t * 1.3) * Math.cos(t * 0.31) + 30 * Math.sin(t * 3.7);
      const y = 220 + 90 * Math.sin(t * 2.1 + 0.5) * Math.cos(t * 0.17);
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
    g.stroke();
    g.restore();
    f('#2a2f55', () => R(140, 50, 200, 16, 3));
    g.strokeStyle = '#2a2f55';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(240, 66);
    g.lineTo(196, 170);
    g.lineTo(276, 236);
    g.stroke();
    f('#5b6fd6', () => g.arc(196, 170, 16, 0, TAU));
    f('#f2b134', () => g.arc(276, 236, 20, 0, TAU));
    f('#2a2f55', () => g.arc(240, 66, 8, 0, TAU));
  },
  station(g, W, H, f, R) {
    f('#ffd36e', () => g.arc(90, 80, 30, 0, TAU));
    f('#ffffff', () => {
      R(300, 86, 100, 34, 17);
      g.moveTo(356, 92);
      g.arc(334, 92, 22, 0, TAU);
    });
    f('#7b8794', () => R(232, 110, 10, 210, 3));
    f('#f4f1ea', () => R(196, 200, 82, 62, 6));
    f('#3fa7a0', () => {
      R(206, 212, 62, 8, 2);
      R(206, 228, 62, 8, 2);
    });
    g.strokeStyle = '#2a2733';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(190, 110);
    g.lineTo(284, 110);
    g.moveTo(237, 86);
    g.lineTo(237, 134);
    g.stroke();
    f('#e5482f', () => {
      g.arc(190, 110, 11, 0, TAU);
      g.moveTo(295, 110);
      g.arc(284, 110, 11, 0, TAU);
    });
  },
  arm(g, W, H, f, R) {
    f('#3fa7a0', () => R(372, 262, 44, 44, 5));
    f('#2a2733', () => R(150, 284, 140, 26, 8));
    const seg = (x, y, a, l, c) => {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      f(c, () => R(-14, -l, 28, l + 4, 12));
      g.restore();
    };
    seg(220, 288, 0.45, 120, '#f2a541');
    seg(273, 178, 1.35, 110, '#e5482f');
    f('#7b8794', () => {
      R(376, 132, 30, 8, 3);
      R(376, 162, 30, 8, 3);
    });
    f('#2a2733', () => {
      g.arc(220, 288, 12, 0, TAU);
      g.moveTo(285, 178);
      g.arc(273, 178, 12, 0, TAU);
      g.moveTo(391, 151);
      g.arc(381, 151, 10, 0, TAU);
    });
  },
  tokyo(g, W, H, f, R) {
    f('#fff4d6', () => g.arc(390, 70, 24, 0, TAU));
    for (let i = 0; i < 14; i++) {
      const w = 26 + hash(i) * 24;
      const h = 60 + hash(i + 9) * 130;
      const x = i * 36 - 10;
      f(i % 2 ? '#3a3270' : '#46408a', () => R(x, H - 60 - h, w, h + 60, 2));
      g.fillStyle = '#ffd772';
      for (let yy = H - 50 - h; yy < H - 70; yy += 16)
        for (let xx = x + 5; xx < x + w - 6; xx += 10) if (hash(xx * 7 + yy) > 0.45) g.fillRect(xx, yy, 5, 7);
    }
    g.strokeStyle = '#e5482f';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(296, H - 60);
    g.lineTo(330, 90);
    g.lineTo(364, H - 60);
    g.moveTo(310, 240);
    g.lineTo(350, 240);
    g.moveTo(318, 170);
    g.lineTo(342, 170);
    g.stroke();
  },
  kana(g, W, H, f, R) {
    g.save();
    g.translate(110, 200);
    g.rotate(-0.2);
    f('#f39bb6', () => R(-50, -70, 100, 140, 10));
    g.restore();
    g.save();
    g.translate(370, 200);
    g.rotate(0.18);
    f('#fbd0dc', () => R(-50, -70, 100, 140, 10));
    g.restore();
    f('#2a2733', () => R(168, 46, 144, 290, 24));
    f('#fbf9f4', () => R(178, 62, 124, 258, 16));
    g.fillStyle = '#e5482f';
    g.font = '700 110px "Yu Gothic","Hiragino Sans","Noto Sans JP",sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('あ', 240, 170);
    g.fillStyle = '#2a2733';
    g.font = '600 26px Fredoka, sans-serif';
    g.fillText('a', 240, 262);
  },
  plane(g, W, H, f, R) {
    g.save();
    g.setLineDash([10, 10]);
    g.strokeStyle = '#ffffff';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(30, 290);
    g.bezierCurveTo(120, 150, 200, 320, 300, 180);
    g.stroke();
    g.restore();
    f('#fbf9f4', () => {
      g.moveTo(430, 110);
      g.lineTo(290, 150);
      g.lineTo(335, 172);
      g.closePath();
    });
    f('#e3dccd', () => {
      g.moveTo(430, 110);
      g.lineTo(335, 172);
      g.lineTo(320, 206);
      g.closePath();
    });
  },
  fair(g, W, H, f, R) {
    f('#fbf9f4', () => {
      g.moveTo(80, 92);
      g.lineTo(150, 106);
      g.lineTo(150, 296);
      g.lineTo(80, 282);
      g.closePath();
    });
    f('#ffffff', () => R(150, 96, 170, 210, 2));
    f('#fbf9f4', () => {
      g.moveTo(320, 106);
      g.lineTo(390, 92);
      g.lineTo(390, 282);
      g.lineTo(320, 296);
      g.closePath();
    });
    f('#3fa7a0', () => R(170, 114, 130, 30, 4));
    g.strokeStyle = '#e5482f';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(176, 276);
    g.quadraticCurveTo(214, 170, 300, 176);
    g.stroke();
    f('#f2b134', () => R(94, 132, 44, 40, 3));
    f('#5b6fd6', () => R(334, 140, 44, 58, 3));
    f('#e5482f', () => {
      g.moveTo(438, 40);
      g.lineTo(456, 80);
      g.lineTo(420, 80);
      g.closePath();
    });
    f('#cfe6f2', () => R(422, 80, 32, 74, 6));
    f('#e5482f', () => {
      g.moveTo(422, 136);
      g.lineTo(408, 166);
      g.lineTo(422, 154);
      g.closePath();
      g.moveTo(454, 136);
      g.lineTo(468, 166);
      g.lineTo(454, 154);
      g.closePath();
    });
  },
  gripper(g, W, H, f, R) {
    f('#fbf3e4', () => g.ellipse(240, 238, 34, 44, 0, 0, TAU));
    f('#7b8794', () => R(170, 40, 140, 56, 10));
    f('#5d6d7e', () => R(222, 10, 36, 34, 4));
    const fin = (x, a) => {
      g.save();
      g.translate(x, 92);
      g.rotate(a);
      f('#f39bb6', () => R(-18, 0, 36, 160, 18));
      g.strokeStyle = 'rgba(255,255,255,.55)';
      g.lineWidth = 3;
      for (let i = 1; i < 6; i++) {
        g.beginPath();
        g.moveTo(-10, i * 26);
        g.lineTo(10, i * 26);
        g.stroke();
      }
      g.restore();
    };
    fin(188, -0.08);
    fin(292, 0.08);
  },
  chart(g, W, H, f, R) {
    f('#7b8794', () => R(226, 250, 28, 60, 2));
    f('#2a2733', () => R(70, 40, 340, 222, 12));
    f('#f4f6f8', () => R(84, 54, 312, 180, 6));
    [
      [108, 0.5],
      [146, 0.82],
      [184, 0.32],
      [222, 0.7],
      [260, 0.6],
    ].forEach(([x, h], i) => f(i === 2 ? '#e5482f' : '#3fa7a0', () => R(x, 214 - 140 * h, 28, 140 * h, 3)));
    g.strokeStyle = '#f2b134';
    g.lineWidth = 5;
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(306, 196);
    g.lineTo(330, 150);
    g.lineTo(352, 170);
    g.lineTo(378, 92);
    g.stroke();
  },
  bench(g, W, H, f, R) {
    f('#8a5a3c', () => R(40, 250, 400, 18, 4));
    f('#2a2733', () => R(80, 116, 180, 134, 10));
    f('#123b2e', () => R(96, 132, 118, 84, 4));
    g.strokeStyle = '#7dffb0';
    g.lineWidth = 3;
    g.beginPath();
    for (let x = 0; x <= 110; x += 2) {
      const y = 174 + Math.sin(x * 0.17) * 24;
      if (x) g.lineTo(100 + x, y);
      else g.moveTo(100, y);
    }
    g.stroke();
    f('#e5482f', () => g.arc(236, 150, 10, 0, TAU));
    f('#f2b134', () => g.arc(236, 192, 10, 0, TAU));
    f('#7b8794', () => R(304, 170, 96, 80, 8));
    f('#c9ced6', () => g.arc(352, 210, 26, 0, TAU));
    f('#2a2733', () => R(346, 180, 12, 30, 4));
    g.strokeStyle = '#e5482f';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(260, 230);
    g.bezierCurveTo(282, 290, 292, 196, 304, 226);
    g.stroke();
  },
  tape(g, W, H, f, R) {
    f('#e9e2d2', () => R(80, 84, 320, 206, 16));
    f('#e5482f', () => R(104, 104, 272, 72, 6));
    f('#2a2733', () => R(138, 196, 204, 66, 33));
    f('#fbf9f4', () => {
      g.arc(192, 229, 22, 0, TAU);
      g.moveTo(310, 229);
      g.arc(288, 229, 22, 0, TAU);
    });
    g.fillStyle = '#fbf9f4';
    g.font = '600 32px Fredoka, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('BEAT TAPE', 240, 141);
  },
  coast(g, W, H, f, R) {
    f('#ffb37c', () => g.arc(150, 150, 46, 0, TAU));
    f('#4c9fc8', () => R(0, 206, W, 200, 0));
    for (let i = 0; i < 5; i++) f(i % 2 ? '#fbf9f4' : '#e5482f', () => R(350, 98 + i * 22, 30, 22, 0));
    f('#2a2733', () => R(342, 80, 46, 18, 3));
    f('#fff1a8', () => R(354, 66, 22, 14, 2));
    g.strokeStyle = 'rgba(255,255,255,.7)';
    g.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.moveTo(40 + i * 90, 236 + i * 8);
      g.lineTo(90 + i * 90, 236 + i * 8);
      g.stroke();
    }
  },
  grid(g, W, H, f, R) {
    const s = 32;
    const x0 = 48;
    const y0 = 30;
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 12; i++) {
        const w = hash(i * 13 + j * 7) > 0.78 && !(i < 2 && j > 5) && !(i > 9 && j < 2);
        g.fillStyle = w ? '#2a2f55' : hash(i + j * 31) > 0.45 ? '#d6e2ff' : '#f4f7ff';
        g.fillRect(x0 + i * s, y0 + j * s, s - 2, s - 2);
      }
    g.strokeStyle = '#e5482f';
    g.lineWidth = 6;
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(x0 + 16, y0 + 7 * s + 16);
    [
      [2, 7],
      [2, 5],
      [5, 5],
      [5, 3],
      [8, 3],
      [8, 1],
      [11, 1],
    ].forEach(([i, j]) => g.lineTo(x0 + i * s + 16, y0 + j * s + 16));
    g.stroke();
    f('#3fa7a0', () => R(x0 + 2, y0 + 7 * s + 2, s - 6, s - 6, 4));
    f('#e5482f', () => R(x0 + 11 * s + 2, y0 + 2, s - 6, s - 6, 4));
  },
  fire(g, W, H, f, R) {
    for (let j = 0; j < 10; j++)
      for (let i = 0; i < 12; i++) {
        const d = Math.hypot(i - 5, j - 5);
        g.fillStyle = d < 2.5 ? '#2a2a2a' : d < 3.6 ? '#e5482f' : '#4a5a3a';
        g.fillRect(i * 40, j * 40, 39, 39);
      }
  },
  cards(g, W, H, f, R) {
    [
      [90, -0.12, '#ffffff'],
      [240, 0, '#ffffff'],
      [390, 0.12, '#ffffff'],
    ].forEach(([x, a, c], i) => {
      g.save();
      g.translate(x, 190);
      g.rotate(a);
      f(c, () => R(-70, -90, 140, 180, 14));
      g.fillStyle = '#5b6fd6';
      g.font = '600 22px Fredoka, sans-serif';
      g.textAlign = 'center';
      g.fillText(['word', 'mot', '語'][i], 0, 8);
      g.restore();
    });
  },
  droneart(g, W, H, f, R) {
    for (let i = 0; i < 9; i++)
      f(i % 2 ? '#7b8794' : '#9aa5b1', () => R(20 + i * 50, 120 + hash(i) * 80, 44, 200, 2));
    g.strokeStyle = '#3fd0ff';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(40, 90);
    g.bezierCurveTo(160, 30, 300, 140, 440, 70);
    g.stroke();
    f('#2a2733', () => R(220, 64, 40, 12, 4));
    f('#2a2733', () => {
      g.arc(212, 62, 10, 0, TAU);
      g.moveTo(278, 62);
      g.arc(268, 62, 10, 0, TAU);
    });
  },
  phone(g, W, H, f, R) {
    f('#2a2733', () => R(160, 26, 160, 300, 24));
    f('#fbf9f4', () => R(170, 46, 140, 262, 14));
    ['Drinks ×6', 'Chips ×3', 'Cake ×1', 'Ice ×2'].forEach((t, i) => {
      f(i < 2 ? '#3fa7a0' : '#e3dccd', () => R(184, 70 + i * 50, 22, 22, 5));
      g.fillStyle = '#2a2733';
      g.font = '600 18px Nunito, sans-serif';
      g.textAlign = 'left';
      g.fillText(t, 216, 87 + i * 50);
    });
  },
  zed(g, W, H, f, R) {
    g.fillStyle = 'rgba(120,200,90,.25)';
    g.beginPath();
    g.arc(240, 190, 150, 0, TAU);
    g.fill();
    [
      [200, 170, '#d96a4a'],
      [290, 200, '#6a8a5a'],
      [320, 150, '#6a8a5a'],
    ].forEach(([x, y, c]) => {
      f(c, () => R(x - 14, y - 10, 28, 34, 6));
      f('#f2d0a6', () => R(x - 12, y - 34, 24, 24, 6));
    });
  },
  cooling(g, W, H, f, R) {
    f('#7b8794', () => R(60, 190, 360, 22, 4));
    f('#5d6d7e', () => {
      R(80, 212, 14, 90, 3);
      R(386, 212, 14, 90, 3);
    });
    for (let i = 0; i < 4; i++) f('#3f7fd6', () => R(90 + i * 80, 120, 64, 70, 6));
    g.strokeStyle = '#3fd0ff';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(70, 110);
    g.lineTo(410, 110);
    g.lineTo(410, 170);
    g.stroke();
    f('#2a2733', () => R(330, 40, 90, 56, 6));
    f('#7dffb0', () => R(340, 50, 70, 36, 3));
  },
  ar(g, W, H, f, R) {
    g.save();
    g.translate(160, 178);
    g.rotate(-0.1);
    f('#f7cf2f', () => R(-92, -128, 184, 256, 12));
    f('#f2a05a', () => R(-82, -118, 164, 236, 6));
    f('#ffe6b0', () => R(-72, -92, 144, 96, 3));
    g.fillStyle = '#2a2320';
    g.font = '800 17px Nunito, sans-serif';
    g.textAlign = 'left';
    g.fillText('Emberkit', -72, -100);
    g.textAlign = 'right';
    g.fillStyle = '#c8321f';
    g.fillText('60 HP', 72, -100);
    f('#f08a3a', () => {
      g.moveTo(-30, -76);
      g.lineTo(-8, -56);
      g.lineTo(8, -56);
      g.lineTo(30, -76);
      g.lineTo(32, -40);
      g.arc(0, -38, 32, 0, Math.PI);
      g.closePath();
    });
    f('#2a2320', () => {
      g.arc(-13, -42, 5, 0, TAU);
      g.moveTo(18, -42);
      g.arc(13, -42, 5, 0, TAU);
    });
    ['#e8552d', '#e8552d'].forEach((c, i) => {
      f(c, () => g.arc(-60, 30 + i * 38, 10, 0, TAU));
      f('rgba(0,0,0,.45)', () => R(-40, 26 + i * 38, 78, 8, 3));
      f('#2a2320', () => R(50, 24 + i * 38, 22, 12, 3));
    });
    g.restore();
    g.fillStyle = '#2a2733';
    g.beginPath();
    g.arc(350, 180, 82, 0, TAU);
    g.fill();
    f('#e23b2e', () => {
      g.arc(350, 180, 75, Math.PI, TAU);
      g.closePath();
    });
    f('#f7f5ef', () => {
      g.arc(350, 180, 75, 0, Math.PI);
      g.closePath();
    });
    f('#2a2733', () => R(275, 172, 150, 16, 0));
    f('#2a2733', () => g.arc(350, 180, 25, 0, TAU));
    f('#f7f5ef', () => g.arc(350, 180, 15, 0, TAU));
  },
  parking(g, W, H, f, R) {
    f('#3f7fd6', () => R(170, 50, 140, 140, 20));
    g.fillStyle = '#ffffff';
    g.font = '700 110px Nunito, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('P', 240, 124);
    f('#7b8794', () => R(232, 190, 16, 110, 3));
  },
  leaf(g, W, H, f, R) {
    f('#3fae62', () => {
      g.moveTo(150, 250);
      g.bezierCurveTo(140, 110, 260, 60, 340, 70);
      g.bezierCurveTo(330, 170, 260, 250, 150, 250);
    });
    g.strokeStyle = '#e3f4e4';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(160, 240);
    g.quadraticCurveTo(240, 160, 330, 80);
    g.stroke();
    g.fillStyle = '#2a2733';
    g.font = '700 40px Nunito, sans-serif';
    g.textAlign = 'center';
    g.fillText('CO₂ −40%', 350, 250);
  },
  vines(g, W, H, f, R) {
    f('#d9c48a', () => {
      g.moveTo(0, 260);
      g.quadraticCurveTo(200, 60, 480, 140);
      g.lineTo(480, 400);
      g.lineTo(0, 400);
    });
    g.strokeStyle = '#6f8a3a';
    g.lineWidth = 5;
    for (let i = 0; i < 9; i++) {
      g.beginPath();
      g.moveTo(40 + i * 50, 250 - i * 10);
      g.lineTo(80 + i * 50, 330);
      g.stroke();
    }
    f('#8a2a4a', () => {
      g.arc(380, 90, 12, 0, TAU);
      g.moveTo(404, 96);
      g.arc(396, 96, 12, 0, TAU);
      g.moveTo(398, 116);
      g.arc(388, 114, 12, 0, TAU);
    });
  },
  chipcar(g, W, H, f, R) {
    f('#3f7fd6', () => {
      g.moveTo(70, 240);
      g.lineTo(110, 180);
      g.lineTo(210, 160);
      g.lineTo(300, 160);
      g.lineTo(370, 200);
      g.lineTo(420, 210);
      g.lineTo(420, 250);
      g.lineTo(70, 250);
      g.closePath();
    });
    f('#2a2733', () => {
      g.arc(140, 252, 26, 0, TAU);
      g.moveTo(376, 252);
      g.arc(350, 252, 26, 0, TAU);
    });
    f('#2a2733', () => R(200, 40, 80, 80, 8));
    g.strokeStyle = '#f2b134';
    g.lineWidth = 4;
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.moveTo(210 + i * 20, 30);
      g.lineTo(210 + i * 20, 40);
      g.moveTo(210 + i * 20, 120);
      g.lineTo(210 + i * 20, 130);
      g.stroke();
    }
    g.fillStyle = '#f2b134';
    g.font = '700 26px Nunito, sans-serif';
    g.textAlign = 'center';
    g.fillText('AI', 240, 90);
  },
  workflow(g, W, H, f, R) {
    f('#c9a070', () => {
      g.moveTo(60, 140);
      g.lineTo(240, 70);
      g.lineTo(420, 140);
      g.lineTo(420, 300);
      g.lineTo(60, 300);
      g.closePath();
    });
    f('#6b4a3a', () => R(190, 190, 100, 110, 4));
    for (let i = 0; i < 3; i++) f('#f2b134', () => R(90 + i * 36, 240, 30, 30, 3));
    f('#3fa7a0', () => R(330, 230, 70, 40, 6));
  },
  pot(g, W, H, f, R) {
    f('#e5482f', () => R(140, 150, 200, 120, 24));
    f('#c23a24', () => R(126, 140, 228, 24, 10));
    f('#2a2733', () => {
      R(108, 170, 30, 14, 6);
      R(342, 170, 30, 14, 6);
    });
    g.strokeStyle = 'rgba(255,255,255,.9)';
    g.lineWidth = 5;
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.moveTo(200 + i * 40, 120);
      g.bezierCurveTo(180 + i * 40, 90, 220 + i * 40, 70, 200 + i * 40, 40);
      g.stroke();
    }
  },
  diary(g, W, H, f, R) {
    f('#6b4a9a', () => R(140, 40, 200, 260, 12));
    f('#fbf9f4', () => R(160, 58, 170, 224, 6));
    g.fillStyle = '#6b4a9a';
    g.font = '700 60px "Yu Gothic","Hiragino Sans","Noto Sans JP",sans-serif';
    g.textAlign = 'center';
    g.fillText('日記', 245, 150);
    g.fillStyle = '#f2b134';
    g.font = '30px sans-serif';
    g.fillText('★★★★☆', 245, 220);
  },
  car(g, W, H, f, R) {
    g.fillStyle = '#5a5a62';
    g.fillRect(0, 262, W, 40);
    g.fillStyle = '#ffffff';
    for (let x = 10; x < W; x += 70) g.fillRect(x, 280, 36, 5);
    g.strokeStyle = 'rgba(255,255,255,.8)';
    g.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.moveTo(20, 200 + i * 18);
      g.lineTo(80, 200 + i * 18);
      g.stroke();
    }
    f('#fbf9f4', () => {
      g.moveTo(96, 250);
      g.lineTo(104, 214);
      g.lineTo(180, 204);
      g.lineTo(226, 170);
      g.lineTo(330, 168);
      g.lineTo(370, 204);
      g.lineTo(420, 210);
      g.lineTo(424, 250);
      g.closePath();
    });
    f('#2a3a4a', () => {
      g.moveTo(236, 176);
      g.lineTo(322, 175);
      g.lineTo(350, 204);
      g.lineTo(206, 204);
      g.closePath();
    });
    f('#9aa0a8', () => R(100, 236, 324, 6, 2));
    f('#2a2733', () => {
      g.arc(160, 252, 24, 0, TAU);
      g.moveTo(386, 252);
      g.arc(362, 252, 24, 0, TAU);
    });
    f('#c9ced6', () => {
      g.arc(160, 252, 14, 0, TAU);
      g.moveTo(376, 252);
      g.arc(362, 252, 14, 0, TAU);
    });
  },
  gamepad(g, W, H, f, R) {
    f('#2a2733', () => {
      R(120, 120, 240, 120, 50);
    });
    f('#3a3550', () => {
      R(160, 150, 20, 60, 4);
      R(140, 170, 60, 20, 4);
    });
    f('#e5482f', () => g.arc(320, 165, 12, 0, TAU));
    f('#3fa7a0', () => g.arc(296, 190, 12, 0, TAU));
    f('#f2b134', () => g.arc(344, 190, 12, 0, TAU));
    f('#5b6fd6', () => g.arc(320, 214, 12, 0, TAU));
  },
  nodes(g, W, H, f, R) {
    g.strokeStyle = 'rgba(255,255,255,.08)';
    g.lineWidth = 1;
    for (let x = 0; x < W; x += 24) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, H);
      g.stroke();
    }
    for (let y = 0; y < H; y += 24) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(W, y);
      g.stroke();
    }
    const N = [
      [50, 60, '#e5482f'],
      [260, 40, '#3f7fd6'],
      [260, 180, '#3fa7a0'],
    ];
    g.strokeStyle = '#ffffff';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(190, 90);
    g.bezierCurveTo(230, 90, 220, 70, 260, 70);
    g.moveTo(190, 110);
    g.bezierCurveTo(230, 110, 220, 210, 260, 210);
    g.stroke();
    N.forEach(([x, y, c]) => {
      f('#2a3550', () => R(x, y, 140, 90, 8));
      f(c, () => R(x, y, 140, 24, 8));
    });
  },
  code(g, W, H, f, R) {
    [
      [60, 60, 180, '#c792ea'],
      [80, 92, 240, '#82aaff'],
      [80, 124, 160, '#c3e88d'],
      [100, 156, 220, '#f78c6c'],
      [80, 188, 120, '#82aaff'],
      [60, 220, 90, '#c792ea'],
    ].forEach(([x, y, w, c]) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, 12);
    });
    f('#3fae62', () => R(300, 200, 150, 44, 22));
    g.fillStyle = '#ffffff';
    g.font = '700 20px Nunito, sans-serif';
    g.textAlign = 'center';
    g.fillText('✓ solved', 375, 228);
  },
  trail(g, W, H, f, R) {
    f('#d9c48a', () => {
      g.moveTo(200, 400);
      g.bezierCurveTo(260, 300, 180, 240, 250, 180);
      g.lineTo(270, 180);
      g.bezierCurveTo(220, 240, 320, 300, 290, 400);
      g.closePath();
    });
    [
      [60, 160],
      [120, 120],
      [380, 130],
      [430, 170],
      [340, 90],
    ].forEach(([x, y]) =>
      f('#3f8a4f', () => {
        g.moveTo(x, y - 80);
        g.lineTo(x + 40, y + 70);
        g.lineTo(x - 40, y + 70);
        g.closePath();
      }),
    );
    f('#ffd36e', () => g.arc(250, 60, 26, 0, TAU));
  },
  hike(g, W, H, f, R) {
    f('#cfe4ef', () => R(0, 0, W, H, 0));
    f('#9fb8a0', () => {
      g.moveTo(0, 260);
      g.lineTo(120, 150);
      g.lineTo(210, 230);
      g.lineTo(330, 120);
      g.lineTo(480, 250);
      g.lineTo(480, 400);
      g.lineTo(0, 400);
      g.closePath();
    });
    f('#c9a06a', () => {
      g.moveTo(60, 400);
      g.lineTo(90, 250);
      g.lineTo(150, 230);
      g.lineTo(170, 400);
      g.closePath();
    });
    f('#b88a58', () => {
      g.moveTo(300, 400);
      g.lineTo(320, 220);
      g.lineTo(390, 200);
      g.lineTo(420, 400);
      g.closePath();
    });
    f('#5f9a52', () => {
      g.moveTo(170, 400);
      g.bezierCurveTo(220, 330, 260, 330, 300, 400);
      g.closePath();
    });
    f('#e8d9b0', () => {
      g.moveTo(225, 400);
      g.bezierCurveTo(240, 350, 250, 320, 236, 290);
      g.lineTo(246, 290);
      g.bezierCurveTo(262, 330, 256, 360, 262, 400);
      g.closePath();
    });
    f('#ffffff', () => R(200, 150, 46, 36, 4));
    f('#e5482f', () => R(208, 158, 30, 20, 2));
  },
  bib(g, W, H, f, R) {
    f('#ffffff', () => R(110, 70, 260, 190, 10));
    f('#e5482f', () => R(110, 70, 260, 40, 10));
    g.fillStyle = '#2a2733';
    g.font = '800 80px Nunito, sans-serif';
    g.textAlign = 'center';
    g.fillText('21.1', 240, 210);
    f('#7b8794', () => {
      g.arc(130, 90, 6, 0, TAU);
      g.moveTo(356, 90);
      g.arc(350, 90, 6, 0, TAU);
    });
  },
  wheel(g, W, H, f, R) {
    g.strokeStyle = '#e5e5ea';
    g.lineWidth = 26;
    g.beginPath();
    g.arc(240, 170, 110, 0, TAU);
    g.stroke();
    f('#3a3a44', () => R(196, 146, 88, 70, 14));
    g.lineWidth = 20;
    g.beginPath();
    g.moveTo(130, 180);
    g.lineTo(196, 180);
    g.moveTo(284, 180);
    g.lineTo(350, 180);
    g.moveTo(240, 216);
    g.lineTo(240, 270);
    g.stroke();
    f('#e5482f', () => R(232, 56, 16, 22, 3));
  },
  board(g, W, H, f, R) {
    f('#1f6a3a', () => R(100, 80, 280, 180, 10));
    f('#2a2733', () => R(200, 130, 80, 80, 6));
    g.strokeStyle = '#c9a04a';
    g.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      g.beginPath();
      g.moveTo(120, 100 + i * 28);
      g.lineTo(200, 140 + i * 10);
      g.stroke();
    }
    ['#ff4a4a', '#4aff7a', '#4a9aff', '#ffd24a'].forEach((c, i) => {
      g.save();
      g.shadowColor = c;
      g.shadowBlur = 24;
      g.fillStyle = c;
      g.beginPath();
      g.arc(310 + i * 18, 110 + i * 36, 9, 0, TAU);
      g.fill();
      g.restore();
    });
  },
  guitar(g, W, H, f, R) {
    g.save();
    g.translate(240, 200);
    g.rotate(-0.6);
    f('#c9762a', () => {
      g.ellipse(0, 60, 70, 80, 0, 0, TAU);
      g.moveTo(52, -30);
      g.ellipse(0, -30, 52, 58, 0, 0, TAU);
    });
    f('#2a2733', () => g.arc(0, 20, 22, 0, TAU));
    f('#6b4a3a', () => R(-10, -200, 20, 150, 3));
    f('#3a2a20', () => R(-16, -240, 32, 44, 6));
    g.restore();
  },
  rugby(g, W, H, f, R) {
    g.save();
    g.translate(240, 170);
    g.rotate(-0.4);
    f('#8a4a2a', () => g.ellipse(0, 0, 130, 78, 0, 0, TAU));
    g.strokeStyle = '#fbf9f4';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(-50, 0);
    g.lineTo(50, 0);
    for (let i = -40; i <= 40; i += 20) {
      g.moveTo(i, -10);
      g.lineTo(i, 10);
    }
    g.stroke();
    g.restore();
  },
  basket(g, W, H, f, R) {
    f('#3fa7a0', () => {
      g.moveTo(130, 150);
      g.lineTo(350, 150);
      g.lineTo(320, 290);
      g.lineTo(160, 290);
      g.closePath();
    });
    g.strokeStyle = '#2a2733';
    g.lineWidth = 6;
    g.beginPath();
    g.arc(240, 150, 90, Math.PI, 0);
    g.stroke();
    f('#e5482f', () => g.arc(200, 140, 26, 0, TAU));
    f('#f2b134', () => g.arc(250, 128, 24, 0, TAU));
    f('#6fae62', () => g.arc(292, 140, 22, 0, TAU));
  },
  sprite(g, W, H, f, R) {
    const P = [
      '....XXXX....',
      '..XXXXXXXX..',
      '.XXXXXXXXXX.',
      '.XXOKXXOKXX.',
      'XXXOKXXOKXXX',
      'XXXXXXXXXXXX',
      'XXXXXMMXXXXX',
      'XXXXXXXXXXXX',
      'XX.XX..XX.XX',
    ];
    const C = { X: '#58c46b', O: '#ffffff', K: '#2a2733', M: '#e5482f' };
    const s = 22;
    const x0 = 240 - 6 * s;
    const y0 = 56;
    g.fillStyle = 'rgba(0,0,0,.06)';
    for (let i = 0; i <= W; i += s) g.fillRect(i, 0, 1, H);
    for (let j = 0; j <= H; j += s) g.fillRect(0, j, W, 1);
    for (const k in C)
      f(C[k], () =>
        P.forEach((row, j) =>
          [...row].forEach((ch, i) => {
            if (ch === k) g.rect(x0 + i * s, y0 + j * s, s, s);
          }),
        ),
      );
  },
};

export function drawCard(it) {
  const W = 480;
  const H = 400;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const g = cv.getContext('2d');
  if (it.pic) {
    cv.width = 720;
    cv.height = 600;
    g.drawImage(it.pic, 0, 0, 720, 600);
    return cv;
  }
  g.fillStyle = it.bg;
  g.fillRect(0, 0, W, H);
  const sh = (fn) => {
    g.save();
    g.shadowColor = 'rgba(0,0,0,.25)';
    g.shadowBlur = 12;
    g.shadowOffsetY = 6;
    fn();
    g.restore();
  };
  const f = (col, fn) =>
    sh(() => {
      g.fillStyle = col;
      g.beginPath();
      fn();
      g.fill();
    });
  const R = (x, y, w, h, r = 8) => {
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  };
  const hill = (col, b, a, s) =>
    f(col, () => {
      g.moveTo(0, H);
      for (let x = 0; x <= W; x += 12)
        g.lineTo(x, b + Math.sin(x * 0.012 + s) * a + Math.sin(x * 0.031 + s * 2) * a * 0.4);
      g.lineTo(W, H);
      g.closePath();
    });
  hill(it.h1, H * 0.66, 14, 1);
  cardArt[it.art](g, W, H, f, R);
  hill(it.h2, H * 0.87, 8, 3);
  return cv;
}

export function drawPolaroid(it) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 600;
  const g = c.getContext('2d');
  g.fillStyle = '#fbf9f4';
  g.fillRect(0, 0, 512, 600);
  g.drawImage(it.cv, 26, 26, 460, 383);
  g.textAlign = 'center';
  g.fillStyle = '#2a2733';
  g.font = '600 36px Fredoka, sans-serif';
  g.fillText(it.title, 256, 472, 460);
  g.fillStyle = '#8a8494';
  g.font = '700 23px Nunito, sans-serif';
  g.fillText(it.kind === 'photo' ? 'Photo' : it.tags.join(' · '), 256, 522, 460);
  return c;
}
