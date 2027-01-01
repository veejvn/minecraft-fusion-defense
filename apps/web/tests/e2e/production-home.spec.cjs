const { test, expect } = require('@playwright/test');

test('built homepage serves full MVP Menu, Collection (22 Defenders), Achievements, 5x10 Grassland Battle, and Save/Resume flow', async ({ page }) => {
  const browserErrors = [];
  const consoleErrors = [];
  page.on('pageerror', error => browserErrors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });

  const response = await page.goto('/');
  expect(response.status()).toBe(200);

  // 1. Main Menu
  await expect(page.getByRole('heading', { name: 'Minecraft Fusion Defense' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Play Grassland Campaign' })).toBeVisible();

  // 2. Defender Collection (6 Base + 16 Fusion + 16 Recipes)
  await page.getByRole('button', { name: /Collection \(/i }).click();
  await expect(page.getByRole('heading', { name: /Defender Collection/i })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Base Defenders (6)' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Fusion Defenders (16)' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Fusion Recipes (16)' })).toBeVisible();
  await page.getByRole('button', { name: 'Fusion Defenders (16)' }).click();
  await expect(page.getByText('Master Trader', { exact: true })).toBeVisible();
  await expect(page.getByText('Iron Ranger')).toBeVisible();
  await expect(page.getByText('Infernal Archon')).toBeVisible();
  await page.getByRole('button', { name: 'Back to Menu' }).click();

  // 3. Achievements
  await page.getByRole('button', { name: /Achievements \(/i }).click();
  await expect(page.getByRole('heading', { name: 'Achievements & Progression' })).toBeVisible();
  await page.getByRole('button', { name: 'Back to Menu' }).click();

  // 4. Level Selection -> Start Grassland 5x10 Battle
  await page.getByRole('button', { name: 'Play Grassland Campaign' }).click();
  await expect(page.getByRole('heading', { name: 'Level Selection' })).toBeVisible();
  await page.getByRole('button', { name: /Play Grassland Campaign|Start New Battle/i }).click();

  // Phaser 1280x720 Canvas + React HUD mount cleanly inside a single viewport (zero vertical scroll)
  await expect(page.locator('canvas')).toHaveCount(1);
  await expect(page.getByText('Loading Grassland Battlefield...')).toHaveCount(0);
  await expect(page.locator('.mfd-toast-float')).toHaveCount(0);
  await expect(page.getByText('Failed to initialize Phaser battlefield.')).toHaveCount(0);
  await expect(page.getByText('WAVE 1/5')).toBeVisible();
  await expect(page.getByText('EMERALDS')).toBeVisible();
  await expect(page.getByRole('button', { name: /Villager/i })).toBeVisible();

  const layoutMetrics = await page.evaluate(() => {
    const canvas = document.querySelector('canvas');
    const rect = canvas.getBoundingClientRect();
    return {
      scrollHeight: document.documentElement.scrollHeight,
      innerHeight: window.innerHeight,
      canvasBottom: rect.bottom,
      canvasHeight: rect.height,
    };
  });
  expect(layoutMetrics.scrollHeight).toBeLessThanOrEqual(layoutMetrics.innerHeight);
  expect(layoutMetrics.canvasBottom).toBeLessThanOrEqual(layoutMetrics.innerHeight);
  expect(layoutMetrics.canvasHeight).toBeGreaterThan(400);

  // Summoning Iron Golem (50 EN) puts Iron Golem card into recharge cooldown (CD Xs) and resets active tool
  const golemCard = page.getByRole('button', { name: /Iron Golem/i });
  await golemCard.click();
  const canvasBox = await page.locator('canvas').boundingBox();
  await page.mouse.click(
    canvasBox.x + (262 / 1280) * canvasBox.width,
    canvasBox.y + (220 / 720) * canvasBox.height,
  );
  await expect(golemCard).toContainText(/CD \d+\.\ds/);

  // Pause and Save & Return to Menu -> triggers localStorage active battle checkpoint
  await page.getByRole('button', { name: 'Pause' }).click();
  await expect(page.getByRole('heading', { name: 'Game Paused' })).toBeVisible();
  await page.getByRole('button', { name: 'Save & Return to Menu' }).click();
  await expect(page.locator('canvas')).toHaveCount(0);

  // 5. Reload browser and verify Continue Saved Battle resumes cleanly
  await page.reload();
  const continueBtn = page.getByRole('button', { name: /Continue Saved Battle/i });
  await expect(continueBtn).toBeVisible();
  await continueBtn.click();
  await expect(page.locator('canvas')).toHaveCount(1);
  await expect(page.getByText('WAVE 1/5')).toBeVisible();
  await expect(page.getByText('EMERALDS')).toBeVisible();
  await expect(page.getByRole('button', { name: /Villager/i })).toBeVisible();

  expect(browserErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});

test('1366x768 laptop viewport fits with 0 scroll, verifies all Collection PNG sprites, supports HUD drag-and-drop summon, and keeps /playtest clean', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });

  const browserErrors = [];
  const consoleErrors = [];
  const failedAssets = [];
  page.on('pageerror', error => browserErrors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('response', response => {
    if (response.url().includes('/assets/') && response.status() >= 400) {
      failedAssets.push(`${response.status()} ${response.url()}`);
    }
  });

  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Minecraft Fusion Defense' })).toBeVisible();

  // 1. How to Play modal & Settings modal
  await page.getByRole('button', { name: 'How to Play' }).click();
  await expect(page.getByRole('heading', { name: 'How to Play' })).toBeVisible();
  await page.getByRole('button', { name: 'Close' }).click();

  await page.getByRole('button', { name: 'Settings' }).click();
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
  await page.getByRole('button', { name: 'Close' }).click();

  // 2. Verify all Defender Collection PNG images load cleanly across all 3 tabs (0 broken images)
  await page.getByRole('button', { name: /Collection \(/i }).click();
  for (const tabName of ['Base Defenders (6)', 'Fusion Defenders (16)', 'Fusion Recipes (16)']) {
    await page.getByRole('button', { name: tabName }).click();
    await page.waitForTimeout(150);
    const brokenImgs = await page.evaluate(() =>
      Array.from(document.querySelectorAll('img'))
        .filter(img => !img.complete || img.naturalWidth === 0)
        .map(img => img.getAttribute('src')),
    );
    expect(brokenImgs, `Broken images on tab ${tabName}`).toEqual([]);
  }
  await page.getByRole('button', { name: 'Back to Menu' }).click();

  // 3. Start Grassland Battle at 1366x768 -> zero vertical scroll & full canvas fit
  await page.getByRole('button', { name: 'Play Grassland Campaign' }).click();
  await page.getByRole('button', { name: /Play Grassland Campaign|Start New Battle/i }).click();
  await expect(page.locator('canvas')).toHaveCount(1);
  await expect(page.getByText('Loading Grassland Battlefield...')).toHaveCount(0);
  await expect(page.locator('.mfd-toast-float')).toHaveCount(0);

  const metrics = await page.evaluate(() => {
    const canvas = document.querySelector('canvas');
    const rect = canvas.getBoundingClientRect();
    return {
      scrollHeight: document.documentElement.scrollHeight,
      innerHeight: window.innerHeight,
      canvasBottom: rect.bottom,
      canvasHeight: rect.height,
    };
  });
  expect(metrics.scrollHeight).toBeLessThanOrEqual(metrics.innerHeight);
  expect(metrics.canvasBottom).toBeLessThanOrEqual(metrics.innerHeight);
  expect(metrics.canvasHeight).toBeGreaterThan(450);

  // 4. Drag-and-drop Iron Golem (50 EN) HUD card onto empty cell (col=1, row=2) on canvas
  const golemCard = page.getByRole('button', { name: /Iron Golem/i });
  const cardBox = await golemCard.boundingBox();
  const canvasBox = await page.locator('canvas').boundingBox();
  const targetX = canvasBox.x + (262 / 1280) * canvasBox.width;
  const targetY = canvasBox.y + (352 / 720) * canvasBox.height;

  await page.mouse.move(cardBox.x + cardBox.width / 2, cardBox.y + cardBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(targetX, targetY, { steps: 10 });
  await page.mouse.up();
  await expect(golemCard).toContainText(/CD \d+\.\ds/);

  // Verify Summon Bar on top, separated Fusion Glove & Shovel docked at top-right, then remove Iron Golem with Shovel
  const desktopPauseBox = await page.getByRole('button', { name: /Pause/i }).boundingBox();
  const desktopGloveBtn = page.getByRole('button', { name: /Fusion Glove/i });
  const shovelBtn = page.getByRole('button', { name: /Shovel/i });
  await expect(desktopGloveBtn).toBeVisible();
  await expect(shovelBtn).toBeVisible();
  const desktopGloveBox = await desktopGloveBtn.boundingBox();
  const desktopShovelBox = await shovelBtn.boundingBox();
  const desktopVillagerBox = await page.getByRole('button', { name: /Villager/i }).boundingBox();
  expect(desktopVillagerBox.y + desktopVillagerBox.height).toBeLessThanOrEqual(canvasBox.y + 8);
  expect(desktopGloveBox.x).toBeGreaterThan(desktopPauseBox.x);
  expect(desktopShovelBox.x).toBeGreaterThan(desktopGloveBox.x);
  expect(desktopShovelBox.x + desktopShovelBox.width).toBeLessThanOrEqual(1366);
  expect(desktopGloveBox.y + desktopGloveBox.height).toBeLessThanOrEqual(canvasBox.y + 8);
  const desktopScrollWidth = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(desktopScrollWidth.scrollWidth).toBeLessThanOrEqual(desktopScrollWidth.innerWidth);

  await shovelBtn.click();
  await expect(shovelBtn).toHaveCSS('border-color', 'rgb(248, 113, 113)');
  await page.mouse.click(targetX, targetY);
  // Shovel resets back to select tool only when removeDefender() succeeds on the occupied cell
  await expect(shovelBtn).toHaveCSS('border-color', 'rgb(100, 116, 139)');
  await expect(page.locator('.mfd-toast-float')).toHaveCount(0);

  // 5. /playtest Campaign-parity sandbox check (1366x768 zero scroll + HUD controls + Balance Editor)
  await page.goto('/playtest');
  await expect(page.locator('canvas')).toHaveCount(1, { timeout: 15000 });
  await expect(page.getByText(/Loading Playtest Battlefield/i)).toHaveCount(0, { timeout: 15000 });

  await page.getByRole('button', { name: /Mode: 5-Wave/i }).click();
  await expect(page.getByRole('button', { name: /Mode: Sandbox/i })).toBeVisible();
  await expect(page.getByText(/Failed to initialize/i)).toHaveCount(0);

  const playtestMetrics = await page.evaluate(() => {
    const canvas = document.querySelector('canvas');
    const rect = canvas.getBoundingClientRect();
    return {
      scrollHeight: document.documentElement.scrollHeight,
      innerHeight: window.innerHeight,
      canvasBottom: rect.bottom,
      canvasHeight: rect.height,
    };
  });
  expect(playtestMetrics.scrollHeight).toBeLessThanOrEqual(playtestMetrics.innerHeight);
  expect(playtestMetrics.canvasBottom).toBeLessThanOrEqual(playtestMetrics.innerHeight);
  expect(playtestMetrics.canvasHeight).toBeGreaterThan(400);

  await expect(page.getByRole('button', { name: /Villager/i })).toBeVisible();
  await expect(page.getByRole('button', { name: /Skeleton/i })).toBeVisible();
  await expect(page.getByRole('button', { name: /Glove/i })).toBeVisible();
  await expect(page.getByRole('button', { name: /Shovel/i })).toBeVisible();
  const balanceBtn = page.getByRole('button', { name: /Balance/i });
  await expect(balanceBtn).toBeVisible();
  await balanceBtn.click();
  await expect(page.getByRole('heading', { name: /Live Game Balance Editor/i })).toBeVisible();
  await page.getByRole('button', { name: /Close \[Esc\]/i }).click();

  expect(failedAssets).toEqual([]);
  expect(browserErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});

test('/playtest persists tuned balance preset in localStorage across reload and warns before Reset Campaign Defaults', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });

  const browserErrors = [];
  const consoleErrors = [];
  page.on('pageerror', error => browserErrors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });

  await page.goto('/playtest');
  await expect(page.locator('canvas')).toHaveCount(1, { timeout: 15000 });
  await expect(page.getByText(/Loading Playtest Battlefield/i)).toHaveCount(0, { timeout: 15000 });

  await page.getByRole('button', { name: /Mode: 5-Wave/i }).click();
  await expect(page.getByRole('button', { name: /Mode: Sandbox/i })).toBeVisible();

  await page.getByRole('button', { name: /Balance/i }).click();
  await expect(page.getByRole('heading', { name: /Live Game Balance Editor/i })).toBeVisible();

  const defaultIronGolemHp = await page.getByLabel('Max HP').inputValue();
  await page.getByLabel('Max HP').fill('777');
  await page.getByLabel('Select Defender').selectOption('skeleton');
  const defaultArrowCount = await page.getByLabel('Projectile Count').inputValue();
  const defaultArrowPct = await page.getByLabel('Damage (% AD)').inputValue();
  await page.getByLabel('Projectile Count').fill('24');
  await page.getByLabel('Damage (% AD)').fill('150');
  await page.getByLabel('Select Defender').selectOption('snow_golem');
  const defaultSnowSlowPct = await page.getByLabel('On-Hit Slow (%)').inputValue();
  const defaultSnowSlowDur = await page.getByLabel('On-Hit Slow Duration (s)').inputValue();
  await page.getByLabel('On-Hit Slow (%)').fill('60');
  await page.getByLabel('On-Hit Slow Duration (s)').fill('4');
  await page.getByRole('button', { name: /Apply & Restart Playtest/i }).click();

  await page.reload();
  await expect(page.locator('canvas')).toHaveCount(1);
  await expect(page.getByText(/Loading Playtest Battlefield/i)).toHaveCount(0);

  await page.getByRole('button', { name: /Balance/i }).click();
  await expect(page.getByText('Saved locally')).toBeVisible();
  await expect(page.getByLabel('Max HP')).toHaveValue('777');
  await page.getByLabel('Select Defender').selectOption('skeleton');
  await expect(page.getByLabel('Projectile Count')).toHaveValue('24');
  await expect(page.getByLabel('Damage (% AD)')).toHaveValue('150');
  await page.getByLabel('Select Defender').selectOption('snow_golem');
  await expect(page.getByLabel('On-Hit Slow (%)')).toHaveValue('60');
  await expect(page.getByLabel('On-Hit Slow Duration (s)')).toHaveValue('4');

  await page.getByRole('button', { name: /Reset Campaign Defaults/i }).click();
  await expect(page.getByRole('alertdialog', { name: /Confirm Reset Campaign Defaults/i })).toBeVisible();
  await page.getByRole('button', { name: /Delete Saved & Reset/i }).click();
  await expect(page.getByText('Saved locally')).toHaveCount(0);
  await expect(page.getByLabel('On-Hit Slow (%)')).toHaveValue(defaultSnowSlowPct);
  await expect(page.getByLabel('On-Hit Slow Duration (s)')).toHaveValue(defaultSnowSlowDur);
  await page.getByLabel('Select Defender').selectOption('skeleton');
  await expect(page.getByLabel('Projectile Count')).toHaveValue(defaultArrowCount);
  await expect(page.getByLabel('Damage (% AD)')).toHaveValue(defaultArrowPct);
  await page.getByLabel('Select Defender').selectOption('iron_golem');
  await expect(page.getByLabel('Max HP')).toHaveValue(defaultIronGolemHp);

  await page.getByRole('button', { name: /Close \[Esc\]/i }).click();

  // Dev-only game-data sync button must not appear in production, and API route must reject with 403
  await page.getByRole('button', { name: /Balance/i }).click();
  await expect(page.getByRole('button', { name: /Save to Game JSON/i })).toHaveCount(0);
  await page.getByRole('button', { name: /Close \[Esc\]/i }).click();

  const syncResp = await page.request.post('/api/dev/sync-game-data', { data: {} });
  expect(syncResp.status()).toBe(403);

  expect(browserErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});

test('/editor renders 5-Lane Wave Timeline, Starting Grid, Test Play modal, and keeps dev levels API 403 in production', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });

  const browserErrors = [];
  const consoleErrors = [];
  page.on('pageerror', error => browserErrors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });

  const resp = await page.goto('/editor');
  expect(resp.status()).toBe(200);
  await expect(page.getByRole('heading', { name: /Dev Stage Studio \(\/editor\)/i })).toBeVisible();
  await expect(page.getByText(/5-Lane Wave 1 Timeline/i)).toBeVisible();

  // Create new stage, open Starting Grid & Roster tab, place 1 starter unit, return to Timeline & launch Test Play
  await page.getByRole('button', { name: '+ New Stage' }).click();
  await expect(page.getByRole('button', { name: /Starting Grid & Roster \(0\)/i })).toBeVisible();
  await page.getByRole('button', { name: /Starting Grid & Roster \(0\)/i }).click();
  await expect(page.getByRole('heading', { name: /Starting Defenders on Grid/i })).toBeVisible();
  await page.getByTitle('L1 C1: Empty').click();
  await expect(page.getByRole('button', { name: /Starting Grid & Roster \(1\)/i })).toBeVisible();

  await page.getByRole('button', { name: /Test Play Stage/i }).click();
  const modal = page.getByRole('dialog', { name: 'Stage Test Play' });
  await expect(modal).toBeVisible();
  await expect(page.locator('canvas')).toHaveCount(1);
  await expect(page.getByText('Loading Test Play arena...')).toHaveCount(0);
  await modal.getByRole('button', { name: /Back to Editor/i }).click();
  await expect(page.locator('canvas')).toHaveCount(0);

  // Dev-only /api/dev/levels endpoints must reject with 403 in production
  const getResp = await page.request.get('/api/dev/levels');
  const postResp = await page.request.post('/api/dev/levels', { data: {} });
  const delResp = await page.request.delete('/api/dev/levels?id=stage_2');
  expect(getResp.status()).toBe(403);
  expect(postResp.status()).toBe(403);
  expect(delResp.status()).toBe(403);

  expect(browserErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});

test('mobile portrait shows rotate-to-landscape guard and rotating to landscape fits 5x10 battlefield cleanly', async ({ page }) => {
  const browserErrors = [];
  const consoleErrors = [];
  page.on('pageerror', error => browserErrors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });

  // 1. Mobile Portrait (390x844) -> Rotate-to-Landscape prompt appears automatically
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const rotateDialog = page.getByRole('dialog', { name: 'Rotate Device to Landscape' });
  await expect(rotateDialog).toBeVisible();
  await expect(rotateDialog.getByText('Xoay ngang màn hình để chơi')).toBeVisible();

  // 2. Rotate to Mobile Landscape (844x390) -> prompt auto-dismisses and Grassland battle fits with 0 vertical scroll
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(rotateDialog).toHaveCount(0);

  await page.getByRole('button', { name: 'Play Grassland Campaign' }).click();
  await page.getByRole('button', { name: /Play Grassland Campaign|Start New Battle/i }).click();
  await expect(page.locator('canvas')).toHaveCount(1);
  await expect(page.getByText('Loading Grassland Battlefield...')).toHaveCount(0);
  await expect(page.locator('.mfd-toast-float')).toHaveCount(0);

  const landscapeMetrics = await page.evaluate(() => {
    const canvas = document.querySelector('canvas');
    const rect = canvas.getBoundingClientRect();
    const topRight = document.querySelector('.mfd-hud-top-right');
    const summon = document.querySelector('.mfd-hud-summon-bar');
    const stage = document.querySelector('.mfd-battle-stage');
    return {
      scrollHeight: document.documentElement.scrollHeight,
      innerHeight: window.innerHeight,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      canvasBottom: rect.bottom,
      canvasWidth: rect.width,
      canvasHeight: rect.height,
      topRightScrollWidth: topRight ? topRight.scrollWidth : 0,
      topRightClientWidth: topRight ? topRight.clientWidth : 0,
      summonRect: summon ? summon.getBoundingClientRect().toJSON() : null,
      summonScrollHeight: summon ? summon.scrollHeight : 0,
      summonClientHeight: summon ? summon.clientHeight : 0,
      topRightRect: topRight ? topRight.getBoundingClientRect().toJSON() : null,
      stageRect: stage ? stage.getBoundingClientRect().toJSON() : null,
    };
  });
  expect(landscapeMetrics.scrollHeight).toBeLessThanOrEqual(landscapeMetrics.innerHeight);
  expect(landscapeMetrics.scrollWidth).toBeLessThanOrEqual(landscapeMetrics.innerWidth);
  expect(landscapeMetrics.canvasBottom).toBeLessThanOrEqual(landscapeMetrics.innerHeight);
  expect(landscapeMetrics.canvasWidth).toBeGreaterThan(400);
  expect(landscapeMetrics.canvasHeight).toBeGreaterThan(220);
  expect(landscapeMetrics.topRightScrollWidth).toBeLessThanOrEqual(landscapeMetrics.topRightClientWidth + 1);
  expect(landscapeMetrics.summonScrollHeight).toBeLessThanOrEqual(landscapeMetrics.summonClientHeight + 2);
  expect(landscapeMetrics.summonRect.right).toBeLessThanOrEqual(landscapeMetrics.stageRect.left + 2);
  expect(landscapeMetrics.summonRect.top).toBeGreaterThanOrEqual(landscapeMetrics.topRightRect.bottom - 2);

  const villagerBox844 = await page.getByRole('button', { name: /Villager/i }).first().boundingBox();
  const blazeBox844 = await page.getByRole('button', { name: /Blaze/i }).first().boundingBox();
  const gloveBox844 = await page.getByRole('button', { name: /Fusion Glove/i }).first().boundingBox();
  const shovelBox844 = await page.getByRole('button', { name: /Shovel/i }).first().boundingBox();
  const pauseBox844 = await page.getByRole('button', { name: /Pause|Resume/i }).first().boundingBox();
  expect(blazeBox844.y).toBeGreaterThan(villagerBox844.y);
  expect(gloveBox844.x).toBeGreaterThan(pauseBox844.x);
  expect(shovelBox844.x).toBeGreaterThan(gloveBox844.x);
  expect(gloveBox844.y + gloveBox844.height).toBeLessThanOrEqual(landscapeMetrics.stageRect.top + 4);

  for (const label of ['Villager', 'Blaze', 'Fusion Glove', 'Shovel', 'Toggle Fullscreen Landscape', 'Pause']) {
    const btn = page.getByRole('button', { name: new RegExp(label, 'i') }).first();
    await expect(btn).toBeVisible();
    const box = await btn.boundingBox();
    expect(box).not.toBeNull();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(844);
    expect(box.y + box.height).toBeLessThanOrEqual(390);
  }

  // 3. Smaller Phone Landscape (667x375) -> left summon bar + top-right tools still fit with zero overflow
  await page.setViewportSize({ width: 667, height: 375 });
  const smallLandscapeMetrics = await page.evaluate(() => {
    const topRight = document.querySelector('.mfd-hud-top-right');
    const summon = document.querySelector('.mfd-hud-summon-bar');
    const stage = document.querySelector('.mfd-battle-stage');
    const canvas = document.querySelector('canvas');
    const rect = canvas.getBoundingClientRect();
    return {
      scrollHeight: document.documentElement.scrollHeight,
      innerHeight: window.innerHeight,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      canvasBottom: rect.bottom,
      topRightScrollWidth: topRight ? topRight.scrollWidth : 0,
      topRightClientWidth: topRight ? topRight.clientWidth : 0,
      summonRect: summon ? summon.getBoundingClientRect().toJSON() : null,
      summonScrollHeight: summon ? summon.scrollHeight : 0,
      summonClientHeight: summon ? summon.clientHeight : 0,
      stageRect: stage ? stage.getBoundingClientRect().toJSON() : null,
    };
  });
  expect(smallLandscapeMetrics.scrollHeight).toBeLessThanOrEqual(smallLandscapeMetrics.innerHeight);
  expect(smallLandscapeMetrics.scrollWidth).toBeLessThanOrEqual(smallLandscapeMetrics.innerWidth);
  expect(smallLandscapeMetrics.canvasBottom).toBeLessThanOrEqual(smallLandscapeMetrics.innerHeight);
  expect(smallLandscapeMetrics.topRightScrollWidth).toBeLessThanOrEqual(smallLandscapeMetrics.topRightClientWidth + 1);
  expect(smallLandscapeMetrics.summonScrollHeight).toBeLessThanOrEqual(smallLandscapeMetrics.summonClientHeight + 2);
  expect(smallLandscapeMetrics.summonRect.right).toBeLessThanOrEqual(smallLandscapeMetrics.stageRect.left + 2);

  const gloveBox667 = await page.getByRole('button', { name: /Fusion Glove/i }).first().boundingBox();
  const shovelBox667 = await page.getByRole('button', { name: /Shovel/i }).first().boundingBox();
  const pauseBox667 = await page.getByRole('button', { name: /Pause|Resume/i }).first().boundingBox();
  expect(gloveBox667.x).toBeGreaterThan(pauseBox667.x);
  expect(shovelBox667.x).toBeGreaterThan(gloveBox667.x);

  for (const label of ['Villager', 'Blaze', 'Fusion Glove', 'Shovel', 'Toggle Fullscreen Landscape', 'Pause']) {
    const btn = page.getByRole('button', { name: new RegExp(label, 'i') }).first();
    const box = await btn.boundingBox();
    expect(box).not.toBeNull();
    expect(box.x + box.width).toBeLessThanOrEqual(667);
    expect(box.y + box.height).toBeLessThanOrEqual(375);
  }

  expect(browserErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});

test('/playtest exposes 13 Job Site Blocks & 13 Profession Prototypes, supports Villager + Block fusion and live Block price tuning, and preserves Campaign 22 MVP', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });

  const browserErrors = [];
  const consoleErrors = [];
  const failedAssets = [];
  page.on('pageerror', error => browserErrors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('response', response => {
    if (response.url().includes('/assets/') && response.status() >= 400) {
      failedAssets.push(`${response.status()} ${response.url()}`);
    }
  });

  await page.goto('/playtest');
  await expect(page.locator('canvas')).toHaveCount(1, { timeout: 15000 });
  await expect(page.getByText(/Loading Playtest Battlefield/i)).toHaveCount(0, { timeout: 15000 });

  await page.getByRole('button', { name: /Mode: 5-Wave/i }).click();
  await expect(page.getByRole('button', { name: /Mode: Sandbox/i })).toBeVisible();

  // Open the 13 Job Site Blocks modal and verify all 13 blocks render cleanly at 50 EM default without resizing canvas.
  const canvasBoxInitial = await page.locator('canvas').boundingBox();
  expect(canvasBoxInitial.height).toBeGreaterThan(500);
  await page.getByRole('button', { name: /Blocks \(13\)/i }).click();
  const blocksModal = page.getByRole('dialog', { name: 'Job Site Blocks' });
  await expect(blocksModal).toBeVisible();
  for (const label of ['Composter -> Farmer', 'Barrel -> Fisherman', 'Stonecutter -> Mason']) {
    await expect(blocksModal.getByRole('button', { name: new RegExp(label, 'i') })).toBeVisible();
  }
  await blocksModal.getByRole('button', { name: /Close \[Esc\]/i }).click();
  const canvasBoxAfterModal = await page.locator('canvas').boundingBox();
  expect(Math.abs(canvasBoxAfterModal.height - canvasBoxInitial.height)).toBeLessThanOrEqual(1);
  expect(Math.abs(canvasBoxAfterModal.width - canvasBoxInitial.width)).toBeLessThanOrEqual(1);

  // Switch to Free T1/T2, place a Villager at (2, 2), and fuse it with Composter -> Farmer via modal.
  await page.getByRole('button', { name: /Rules: Campaign/i }).click();
  await expect(page.getByRole('button', { name: /Rules: Free T1\/T2/i })).toBeVisible();

  await page.getByRole('button', { name: /Villager \(FREE\)/i }).click();
  const canvasBoxA = await page.locator('canvas').boundingBox();
  const cellXA = canvasBoxA.x + ((100 + 2.5 * 108) / 1280) * canvasBoxA.width;
  const cellYA = canvasBoxA.y + ((22 + 2.5 * 132) / 720) * canvasBoxA.height;
  await page.mouse.click(cellXA, cellYA);
  await page.waitForTimeout(250);

  // Open Job Site Blocks modal, pick Composter -> Farmer, verify Inspector displays Farmer stats, and click placed Villager to fuse.
  const grantEmBtn = page.getByRole('button', { name: '+500 EM' });
  const grantEmBoxBefore = await grantEmBtn.boundingBox();
  await page.getByRole('button', { name: /Blocks \(13\)/i }).click();
  await page.getByRole('dialog', { name: 'Job Site Blocks' }).getByRole('button', { name: /Composter -> Farmer/i }).click();
  const actionOverlay = page.getByRole('region', { name: 'Active Selection & Tool Actions' });
  await expect(actionOverlay).toContainText(/HP 300/);
  await expect(actionOverlay).toContainText(/DMG 22/);
  const canvasBoxB = await page.locator('canvas').boundingBox();
  const cellXB = canvasBoxB.x + ((100 + 2.5 * 108) / 1280) * canvasBoxB.width;
  const cellYB = canvasBoxB.y + ((22 + 2.5 * 132) / 720) * canvasBoxB.height;
  await page.mouse.click(cellXB, cellYB);
  await page.waitForTimeout(250);

  // Select the fused Farmer and verify Inspector shows live HP, DMG, DPS, Seeded passive on the right side without overlapping canvas or pushing +500 EM onto a new line.
  await page.mouse.click(cellXB, cellYB);
  await expect(actionOverlay.getByRole('button', { name: /Farmer: Harvest Growth/i })).toBeVisible();
  await expect(actionOverlay).toContainText(/DMG 22/);
  await expect(actionOverlay).toContainText(/DPS 22\.0/);
  await expect(actionOverlay).toContainText(/Seeded 3→Root 2s/);
  const inspectorBoxDesktop = await actionOverlay.boundingBox();
  expect(inspectorBoxDesktop).not.toBeNull();
  expect(inspectorBoxDesktop.x).toBeGreaterThanOrEqual(canvasBoxB.x + canvasBoxB.width - 2);
  expect(inspectorBoxDesktop.x + inspectorBoxDesktop.width).toBeLessThanOrEqual(1366);
  expect(inspectorBoxDesktop.y + inspectorBoxDesktop.height).toBeLessThanOrEqual(768);
  const grantEmBoxAfter = await grantEmBtn.boundingBox();
  expect(Math.abs(grantEmBoxAfter.y - grantEmBoxBefore.y)).toBeLessThanOrEqual(1);

  // Verify fusion event recorded in Log.
  await page.getByRole('button', { name: /Log \(/i }).click();
  await expect(page.getByText(/item_composter_to_farmer/i)).toBeVisible();
  await page.getByRole('button', { name: /Close \[Esc\]/i }).click();

  // Open Balance Editor: check Job Blocks (13) tab defaults to tiered prices (Composter = 75 EM) & Defenders (35) includes Professions + Fletcher arrow.
  await page.getByRole('button', { name: /Balance/i }).click();
  await page.getByRole('button', { name: /Job Blocks \(13\)/i }).click();
  const composterPriceInput = page.getByLabel('Composter Price (EM)');
  await expect(composterPriceInput).toHaveValue('75');
  await composterPriceInput.fill('90');

  await page.getByRole('button', { name: /Defenders \(35\)/i }).click();
  const defenderSelect = page.getByLabel('Select Defender');
  await defenderSelect.selectOption('farmer');
  await expect(page.getByText(/PROTOTYPE · \/playtest only/i)).toBeVisible();
  await defenderSelect.selectOption('fletcher');
  await expect(page.getByLabel('Fletcher Enchanted Arrow')).toBeVisible();
  await page.getByRole('button', { name: /Close \[Esc\]/i }).click();

  // Enable No Cooldown button -> summoning Iron Golem in Campaign Rules has 0s CD.
  const noCdBtn = page.getByRole('button', { name: /No CD/i });
  await expect(noCdBtn).toHaveAttribute('aria-pressed', 'false');
  await noCdBtn.click();
  await expect(noCdBtn).toHaveAttribute('aria-pressed', 'true');
  await expect(noCdBtn).toContainText('No CD: ON');

  await page.getByRole('button', { name: /Rules: Free T1\/T2/i }).click();
  await expect(page.getByRole('button', { name: /Rules: Campaign/i })).toBeVisible();
  const golemPlaytestCard = page.getByRole('button', { name: /Iron Golem \(50 EM\)/i });
  await golemPlaytestCard.click();
  const canvasBoxNoCd = await page.locator('canvas').boundingBox();
  await page.mouse.click(
    canvasBoxNoCd.x + ((100 + 3.5 * 108) / 1280) * canvasBoxNoCd.width,
    canvasBoxNoCd.y + ((22 + 3.5 * 132) / 720) * canvasBoxNoCd.height,
  );
  await page.waitForTimeout(200);
  await expect(golemPlaytestCard).not.toContainText(/CD \d+\.\ds/);

  // Responsive check (844x390 landscape): idle inspector rail hides to preserve full battlefield; selecting a card opens right-side drawer without page scroll.
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await page.setViewportSize({ width: 844, height: 390 });
  const actionRailLocator = page.locator('[aria-label="Active Selection & Tool Actions"]');
  await expect(actionRailLocator).toHaveAttribute('data-empty', 'true');
  await expect(actionRailLocator).toBeHidden();

  const compactMetrics = await page.evaluate(() => ({
    scrollHeight: document.documentElement.scrollHeight,
    innerHeight: window.innerHeight,
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(compactMetrics.scrollHeight).toBeLessThanOrEqual(compactMetrics.innerHeight);
  expect(compactMetrics.scrollWidth).toBeLessThanOrEqual(compactMetrics.innerWidth);

  await page.getByRole('button', { name: /Iron Golem \(50 EM\)/i }).click();
  await expect(actionOverlay).toHaveAttribute('data-empty', 'false');
  await expect(actionOverlay).toBeVisible();
  const compactDrawerBox = await actionOverlay.boundingBox();
  expect(compactDrawerBox).not.toBeNull();
  expect(compactDrawerBox.x).toBeGreaterThan(844 / 2);
  expect(compactDrawerBox.x + compactDrawerBox.width).toBeLessThanOrEqual(844);
  expect(compactDrawerBox.y + compactDrawerBox.height).toBeLessThanOrEqual(390);
  await actionOverlay.getByRole('button', { name: /Cancel placement tool/i }).click();
  await expect(actionRailLocator).toBeHidden();

  // Campaign (/) must still preserve the untouched 22 MVP roster (Gate G-0).
  await page.goto('/');
  await page.getByRole('button', { name: /Collection \(/i }).click();
  await expect(page.getByRole('button', { name: 'Base Defenders (6)' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Fusion Defenders (16)' })).toBeVisible();

  expect(failedAssets).toEqual([]);
  expect(browserErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});
