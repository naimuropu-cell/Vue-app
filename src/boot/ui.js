import { boot } from 'quasar/wrappers'
import { useUiStore } from 'src/stores/ui'

export default boot(() => {
  const ui = useUiStore()
  ui.applyTheme()
})
