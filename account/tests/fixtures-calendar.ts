import type {Calendar} from '../shared/calendar';
// Synthetic fixtures only. No copy of the backend's editorial calendar.
export const calendar:Pick<Calendar,'year'|'timeZone'|'reminderTime'|'deliveryWindowMinutes'|'events'|'programs'|'policies'>={year:2027,timeZone:'America/Sao_Paulo',reminderTime:'09:00',deliveryWindowMinutes:180,
 events:[
  {id:'fixture-regular-feb',title:'Encontro fictício A',type:'conference',category:'regular',date:'2027-02-12',status:'active',sourcePage:1,program:'monthly'},
  {id:'fixture-special-mar',title:'Atividade fictícia especial',type:'other',category:'special',date:'2027-03-18',status:'active',sourcePage:1},
  {id:'fixture-regular-dec',title:'Encontro fictício B',type:'conference',category:'regular',date:'2027-12-10',status:'active',sourcePage:1,program:'national'}
 ],programs:{monthly:[{dayOffset:0,time:'15:00',title:'Atividade fictícia'}],national:[{dayOffset:0,time:'15:00',title:'Atividade fictícia'}]},
 policies:{service:[{daysBefore:1,purpose:'service'}],meeting:[{daysBefore:1,purpose:'meeting'}],conference:[{daysBefore:7,purpose:'registration'},{daysBefore:1,purpose:'attendance'}],other:[{daysBefore:1,purpose:'other'}]}};
