const TOKEN_KEY = 'pm_token';
const USER_KEY = 'pm_user';
const ROLE_KEY = 'pm_role';

export function saveAuth(token, user, role){
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  localStorage.setItem(ROLE_KEY, role);
}

export function getToken(){
  return localStorage.getItem(TOKEN_KEY);
}

export function getUser(){
  const s = localStorage.getItem(USER_KEY);
  return s ? JSON.parse(s) : null;
}

export function getUserRole(){
  return localStorage.getItem(ROLE_KEY);
}

export function logout(){
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(ROLE_KEY);
}
