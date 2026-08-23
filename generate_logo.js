const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const publicDir = path.join(__dirname, 'public');

const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" width="500" height="500" fill="none">
  <!-- Magenta Pink Dot (tilted oval matching the logo) -->
  <ellipse cx="136" cy="105" rx="72" ry="72" fill="#D93D77" />
  
  <!-- Sleek Calligraphic Swirl in Dark Charcoal -->
  <path d="M 230 174
           C 256 174 274 196 265 220
           C 255 204 235 190 190 226
           C 142 265 72 365 85 448
           C 95 482 124 478 145 440
           C 182 375 222 272 254 260
           C 278 252 278 280 262 320
           C 240 375 235 422 254 456
           C 276 492 325 490 366 442
           C 418 382 458 295 474 232
           C 480 210 455 226 440 252
           C 414 298 376 392 342 426
           C 316 452 288 450 280 422
           C 268 385 278 335 304 286
           C 334 230 298 210 258 226
           C 214 244 172 342 138 408
           C 118 444 102 444 95 422
           C 85 358 142 258 195 210
           C 218 190 225 174 230 174 Z"
        fill="#262626" />
</svg>`;

fs.writeFileSync(path.join(publicDir, 'wcw_logo.svg'), svgContent);

sharp(Buffer.from(svgContent))
  .resize(512, 512)
  .png()
  .toFile(path.join(publicDir, 'wcw_logo.png'))
  .then(() => {
    console.log('Regenerated /public/wcw_logo.png and /public/wcw_logo.svg with refined path');
  })
  .catch(err => {
    console.error(err);
  });
