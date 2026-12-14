// Explicitly budgeted purchases without a floor model or a load profile.
export const extras={
 table:['Cabinet saw',4200,2],band:['Bandsaw',1250,2],
 welder:['Multiprocess welder',2900,3],fixture:['Welding table',600,3],
 fumes:['Weld fume extractor',3150,3],helmet:['Welding PPE',650,3]
}
export const extraTotal=p=>Object.values(p.addons||{}).reduce((a,n)=>a+n,0)
