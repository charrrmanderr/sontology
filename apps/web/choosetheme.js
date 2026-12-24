// apps/web/choosetheme.js
import { themes } from '@sontology/visual';

const THEME_LABELS = {
  basic: 'Basic',
  basicNight: 'Basic Night',
  archBtw: 'archBtw',
  bluescreen: 'bluescreen',
  cornflower: 'Cornflower',
  teletext: 'Teletext',
  pinkLight: 'Pink Light',
  pinkFull: 'Pink Full',
  bumblebee: 'bumblebee',
  frutigerAero: 'Frutiger Aero',
  frutigerAqua: 'Frutiger Aqua',
  tundraGlass: 'Tundra Glass'
};

export function themeChooser({ initialThemeKey = 'basic', onSelect }) {
  const menuBtn = document.getElementById('btn-theme-menu');
  const menuList = document.getElementById('theme-menu');
  if (!menuBtn || !menuList) return;

  let activeKey = initialThemeKey;

  const updateActiveItem = () => {
    for (const btn of menuList.querySelectorAll('button')) {
      btn.classList.toggle('active', btn.dataset.themeKey === activeKey);
    }
  };

  // Populate theme options
  for (const [key, theme] of Object.entries(themes)) {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.themeKey = key;
    btn.textContent = THEME_LABELS[key] ?? theme.name;

    btn.addEventListener('click', () => {
      activeKey = key;
      updateActiveItem();
      menuList.classList.add('hidden');
      onSelect(theme);
    });

    li.appendChild(btn);
    menuList.appendChild(li);
  }

  updateActiveItem();

  // Toggle dropdown visibility
  menuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    menuList.classList.toggle('hidden');
  });

  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    if (!menuList.contains(e.target) && e.target !== menuBtn) {
      menuList.classList.add('hidden');
    }
  });
}