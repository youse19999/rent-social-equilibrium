export function threshold({k,d,m,eA,eF,beta,gamma}){return beta>0&&gamma>0?(k-d-m+(eA-eF)/beta)/gamma:null}
export function exitThreshold({C,L,U0,S,B}){return B+L>0?(C+L+U0-S)/(B+L):null}
