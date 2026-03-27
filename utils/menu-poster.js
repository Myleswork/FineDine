const { estimatePosterHeight } = require('./menu-layout');

function drawMenuPoster(ctx, subtitle, sections, width = 750, onDrawComplete) {
  const height = estimatePosterHeight(sections);

  ctx.setFillStyle('#fffaf3');
  ctx.fillRect(0, 0, width, height);

  ctx.setTextAlign('center');
  ctx.setFillStyle('#7a2d2d');
  ctx.setFontSize(40);
  ctx.fillText('MENU', width / 2, 80);

  ctx.setFillStyle('#7c645e');
  ctx.setFontSize(24);
  ctx.fillText(subtitle || "Today's Table", width / 2, 128);

  let cursorY = 200;
  sections.forEach((section) => {
    ctx.setFillStyle('#7a2d2d');
    ctx.setFontSize(26);
    ctx.fillText(section.categoryName, width / 2, cursorY);
    cursorY += 48;

    section.items.forEach((item) => {
      ctx.setFillStyle('#4b2e2b');
      ctx.setFontSize(30);
      ctx.fillText(item.name, width / 2, cursorY);
      cursorY += 36;

      if (item.englishName) {
        ctx.setFillStyle('#7c645e');
        ctx.setFontSize(20);
        ctx.fillText(item.englishName, width / 2, cursorY);
        cursorY += 28;
      }

      cursorY += 28;
    });

    cursorY += 20;
  });

  ctx.draw(false, onDrawComplete);
  return height;
}

module.exports = {
  drawMenuPoster
};
