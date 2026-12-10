export type UserRole='contractor'|'labor'|'admin';
export type SessionUser={id:string;email:string;name?:string;role:UserRole;contractorType?:'local'|'company';laborType?:'local'|'company';companyName?:string;companyId?:string|null;trade?:string;city?:string};
export type AuthResult={accessToken:string;user:SessionUser};
