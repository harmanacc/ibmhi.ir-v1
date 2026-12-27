document.querySelectorAll('.imazh-person button').forEach(button=>{
  button.onclick=()=>{
    const row=button.closest('fieldset')
    const frame=wp.media({title:'انتخاب تصویر همکار',library:{type:'image'},multiple:false,button:{text:'انتخاب عکس'}})
    frame.on('select',()=>{
      const image=frame.state().get('selection').first().toJSON()
      row.querySelector('input[type=hidden]').value=image.id
      const preview=row.querySelector('img')
      preview.src=image.sizes?.thumbnail?.url||image.url
      preview.hidden=false
    })
    frame.open()
  }
})
