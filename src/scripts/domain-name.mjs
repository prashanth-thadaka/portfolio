// Pure local formatting. No network or availability assumptions.
export function parseDomain(input, extension=''){
  let raw=String(input).trim().toLowerCase()
  if(!raw)return {valid:false,error:'Enter a business name or a domain.'}
  if(raw.includes('@'))return {valid:false,error:'Enter the domain only. Leave out email addresses and login details.'}
  const url=/^https?:\/\//.test(raw)
  if(url&&extension)raw=raw.replace(/^https?:\/\//,'').split(/[/?#]/,1)[0]
  else raw=raw.replace(/^https?:\/\//,'').replace(/\/$/,'')
  raw=raw.replace(/^www\./,'').replace(/[\u3002\uff0e\uff61]/g,'.')
  const parts=raw.split('.')
  const root=parts.shift().trim().replace(/\s+/g,'-')
  const suffix=parts.length?'.'+parts.join('.'):extension
  const name=root+suffix
  const bad=error=>({valid:false,error})
  if(!root||root.length>63)return bad('Use 1 to 63 characters before the first dot.')
  if(!/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(root))return bad('Use English letters, digits and internal hyphens. Ask us about names in other scripts.')
  if(!suffix)return bad('Include the ending, for example .in or .com.')
  if(!/^(\.[a-z]{2,63}|\.(co|org|net|ac|gov|edu|com|firm|gen|ind|res)\.[a-z]{2})$/.test(suffix))
    return bad('Use the main domain with its ending. Remove paths, extra dots and subdomains.')
  return {root,suffix,name,valid:true}
}
