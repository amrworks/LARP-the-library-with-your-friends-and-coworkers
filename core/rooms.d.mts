import type {State} from './focus.mjs';
export type Pack={version:number;id:string;name:string;author:string;license:string;floor:string;wood:string;glass:string;rug:string};
export const builtins:Pack[],original:Pack;
export function selected(s:State):Pack;
export function available(s:State):Pack[];
export function validatePack(input:unknown):Pack;
