export type UserRole='contractor'|'labor'|'admin';
export type SessionUser={id:string;email:string;name?:string;role:UserRole};
export type AuthResult={accessToken:string;user:SessionUser};
