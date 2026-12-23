// Website formats share the planner, store walkthrough and pricing comparison.
const formatButtons = all('[data-format]')
if (formatButtons.length) {
  const panels = all('.formatPanel'),
    storeGuide = $('#storeGuide')
  const type = $('.builder select[name="Website type"]')
  let manualType = false,
    settingType = false
  type?.addEventListener('change', () => {
    if (!settingType) manualType = true
  })
  function showFormat(index) {
    const selected = formatButtons[index]
    press(selected)
    circle(panels, index)
    if (type && !manualType) {
      settingType = true
      chooseValue(type, index)
      settingType = false
    }
  }
  function selectFromLink() {
    const hash = location.hash.slice(1)
    const i = formatButtons.findIndex((b) => b.id === hash)
    if (i >= 0) showFormat(i)
    if (['order', 'ready', 'storeGuide'].includes(hash)) {
      showFormat(2)
      storeGuide.open = true
    }
  }
  click('[data-format]', (b) => {
    showFormat(+b.dataset.format)
    if (location.protocol !== 'file:') history.replaceState(history.state, '', '#' + b.id)
  })
  window.addEventListener('hashchange', selectFromLink)
  selectFromLink()
}
