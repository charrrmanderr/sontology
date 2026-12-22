// apps/web/choosegraph.js
import { mapInput } from './utilities/interactivityutils.js';

export function graphChooser({ onSelect }) {
  const graphModules = import.meta.glob('../../graphs/*.json', { eager: true });
  const availableGraphs = Object.fromEntries(
    Object.entries(graphModules).map(([path, mod]) => {
      const name = path.split('/').pop().replace('.json', '');
      return [name, mod.default];
    })
  );

  const menuBtn = document.getElementById('btn-graph-menu');
  const menuList = document.getElementById('graph-menu');

  let currentGraphName = 'Select graph';
  const graphNames = Object.keys(availableGraphs);
  const graphButtons = [];

  const updateMenuLabel = () => {
    if (menuBtn) {
      menuBtn.textContent = `${currentGraphName} ▾`;
    }
    for (const { name, btn } of graphButtons) {
      btn.classList.toggle('active', name === currentGraphName);
    }
  };

  const onToggleMenu = (event) => {
    event?.stopPropagation();
    menuList?.classList.toggle('hidden');
  };

  const onCloseMenu = () => {
    menuList?.classList.add('hidden');
  };

  const onStop = () => {
    document.getElementById('btn-stop')?.click();
  };

  const onSelectGraph = (name) => {
    currentGraphName = name;
    onSelect(availableGraphs[name], name);
    onStop();
    updateMenuLabel();
    onCloseMenu();
  };

  // Build menu buttons and bind inputs
  if (menuList) {
    menuList.innerHTML = '';
    for (const name of graphNames) {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = name;
      btn.dataset.graph = name;
      li.appendChild(btn);
      menuList.appendChild(li);
      graphButtons.push({ name, btn });

      mapInput(btn, () => onSelectGraph(name));
    }
  }

  mapInput(menuBtn, onToggleMenu);
  window.addEventListener('click', onCloseMenu);

  updateMenuLabel();
}