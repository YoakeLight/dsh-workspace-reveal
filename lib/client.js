window.__ModuleLoader__.load({ id: `dsh-workspace-reveal`, factory: (require) => {
  var module = { exports: {} }
  var exports = module.exports
  var React = require('react')
  var { IconFolderOpenOutlineRegular } = require('@deepseek-ai/dsh-client-ui-primitives')

  function apply(ctx) {
    ctx.effect(() => ctx.slots.inject('contextMenu.icon', () => ctx.slots.register({
      name: 'contextMenu.icon',
      key: 'workspace.reveal',
    }, () => React.createElement(IconFolderOpenOutlineRegular))), 'workspace-reveal: icon')
    ctx.effect(() => ctx.contextMenus.register({
      id: 'workspace.reveal',
      target: 'workspace',
      order: 200,
      resolve: (target) => [{
        id: 'reveal',
        label: '在文件夹中显示',
        icon: { key: 'workspace.reveal' },
        run: async () => {
          try {
            var res = await fetch('/dsh-workspace-reveal/reveal', {
              method: 'POST',
              headers: { 'content-type': 'application/json', 'x-dsh-workspace-reveal': '1' },
              body: JSON.stringify({ path: target.path }),
            })
            if (!res.ok) window.alert('打开失败：' + res.status)
          } catch (error) {
            window.alert('打开失败：' + error.message)
          }
        },
      }],
    }), 'workspace-reveal: menu')
  }

  exports.apply = apply
  exports.inject = ['contextMenus', 'slots']
  return module.exports
}})
