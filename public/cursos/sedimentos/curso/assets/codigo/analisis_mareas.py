# Análisis armónico, rangos y tendencias de las series horarias de Tumaco (303A) y Buenaventura (085A).
# Datos: Caldwell, Merrifield y Thompson (2015), NOAA NCEI Accession 0019568, doi:10.7289/V5V40S7W.
# Los CSV (año, mes, día, hora, nivel en mm) deben estar en la misma carpeta, con los nombres de ARCH.
import numpy as np, sys
V={'M2':28.9841042,'S2':30.0,'N2':28.4397295,'K2':30.0821373,'K1':15.0410686,'O1':13.9430356,'P1':14.9589314,'Q1':13.3986609,
 'M4':57.9682084,'MS4':58.9841042,'MN4':57.4238337,'M6':86.9523127,'L2':29.5284789,'NU2':28.5125831,'MU2':27.9682084,'2N2':27.8953548,'T2':29.9589333,'Mf':1.0980331,'Mm':0.5443747}
names=list(V); w=np.array([V[k] for k in names])*np.pi/180
ARCH={'303':'h303a_Tumaco_1951_2018.csv','085':'h085a_Buenaventura_1953_2014.csv'}
def load(s):
    a=np.genfromtxt(ARCH[s],delimiter=',',dtype=int)
    t=(np.array([f'{y:04d}-{m:02d}-{d:02d}T{h:02d}' for y,m,d,h in a[:,:4]],dtype='datetime64[h]'))
    z=a[:,4].astype(float); print(s,'valores raros',np.unique(a[:,4][(a[:,4]<-1500)|(a[:,4]>7000)]),'faltantes %.1f%%'%(100*np.mean((z<-1500)|(z>7000))),len(z),'pasos',np.unique(np.diff(t).astype(int))[:6])
    z[(z<-1500)|(z>7000)]=np.nan
    return t,z/1000
for s,n in (('303','Tumaco'),('085','Buenaventura')):
    t,z=load(s); h=(t-np.datetime64('1950-01-01T00')).astype(float); yr=t.astype('datetime64[Y]').astype(int)+1970
    # serie continua
    H=np.arange(h.min(),h.max()+1); Z=np.full(len(H),np.nan); Z[(h-h.min()).astype(int)]=z
    Y=(np.datetime64('1950-01-01T00')+H.astype('timedelta64[h]')).astype('datetime64[Y]').astype(int)+1970
    res=[];R=[]
    for y in range(Y.min(),Y.max()+1):
        m=(Y==y); zz=Z[m]; g=~np.isnan(zz)
        if g.mean()<.85: continue
        tt=H[m]; A=np.hstack([np.ones((m.sum(),1)),np.cos(np.outer(tt,w)),np.sin(np.outer(tt,w))])
        c,*_=np.linalg.lstsq(A[g],zz[g],rcond=None); amp=np.hypot(c[1:len(w)+1],c[len(w)+1:]); ph=np.arctan2(c[len(w)+1:],c[1:len(w)+1])
        r=zz[g]-A[g]@c; res.append([y,c[0],r.std()]+list(amp)+[ (2*ph[0]-ph[names.index('M4')])])
    res=np.array(res); A=dict(zip(names,res[:,3:3+len(names)].T))
    print(n,'años usados',len(res)); good=res[:,2]<np.median(res[:,2])*1.15
    for k in names: print('  %-4s mediana %.3f  (p10 %.3f p90 %.3f)'%(k,np.median(A[k][good]),*np.percentile(A[k][good],[10,90])),end='')
    print(); print(' resid mediana',np.median(res[:,2]),'años buenos',good.sum(), res[~good,0].astype(int))
    M,S=np.median(A['M2'][good]),np.median(A['S2'][good]); print('F=%.3f'%((np.median(A['K1'][good])+np.median(A['O1'][good]))/(M+S)),'2.2M2=%.2f sic=%.2f cuad=%.2f 2M2=%.2f'%(2.2*M,2*(M+S),2*(M-S),2*M))
    print(' fase 2M2-M4 grados',np.round(np.degrees(res[good,-1])%360)[:60])
    # pleamares y bajamares: parábola en extremos locales en ventana ±4 h
    ext=[]
    for i in range(4,len(Z)-4):
        v=Z[i-4:i+5]
        if np.isnan(v).any(): continue
        for sg in (1,-1):
            if sg*Z[i]>=max(sg*v[:4]) and sg*Z[i]>max(sg*v[5:]):
                a,b,c=Z[i-1],Z[i],Z[i+1]; d=a-2*b+c; p=.5*(a-c)/d if d else 0; ext.append((H[i]+p,b-.25*(a-c)*p,sg))
    ext=np.array(ext); dt=np.diff(ext[:,0]); ok=(ext[1:,2]!=ext[:-1,2])&(dt>3.5)&(dt<9)
    rg=np.abs(np.diff(ext[:,1]))[ok]; tm=ext[1:,0][ok]; sube=(ext[1:,2]==1)[ok]
    print(' rangos',len(rg),'media %.2f sd %.2f p10 %.2f p50 %.2f p90 %.2f max %.2f'%(rg.mean(),rg.std(),*np.percentile(rg,[10,50,90]),rg.max()))
    print(' dur creciente %.2f h vaciante %.2f h'%(dt[ok][sube].mean(),dt[ok][~sube].mean()))
    # rango máximo y mínimo de cada quincena (14.765 d)
    b=((tm-tm[0])/(14.765*24)).astype(int); q=[(rg[b==k].max(),rg[b==k].min()) for k in np.unique(b) if (b==k).sum()>50]; q=np.array(q)
    print(' max quincenal: media %.2f sd %.2f p10 %.2f p90 %.2f ; min quincenal media %.2f'%(q[:,0].mean(),q[:,0].std(),*np.percentile(q[:,0],[10,90]),q[:,1].mean()), len(q))
    d=H//24; 
    n_=(len(Z)//24)*24; D=Z[:n_].reshape(-1,24); gd=~np.isnan(D).any(1); dr=D[gd].max(1)-D[gd].min(1); print(' rango diario max-min: media %.2f sd %.2f p10 %.2f p90 %.2f'%(dr.mean(),dr.std(),*np.percentile(dr,[10,90])))
    mth=((np.datetime64('1950-01-01T00')+H.astype('timedelta64[h]')).astype('datetime64[M]')).astype(int); mr=[]
    for k in np.unique(mth):
        v=Z[mth==k]
        if np.isnan(v).mean()<.1: mr.append(np.nanmax(v)-np.nanmin(v))
    print(' rango mensual max-min: media %.2f sd %.2f p10 %.2f p90 %.2f'%(np.mean(mr),np.std(mr),*np.percentile(mr,[10,90])))
    msl=np.nanmean(Z); hw=ext[ext[:,2]==1,1]-msl; print(' pleamar sobre NMM: media %.2f p90 %.2f max obs %.2f'%(hw.mean(),np.percentile(hw,90),hw.max()), 'NMM',msl)
    am=res[:,[0,1]]; 
    for a0,a1 in ((1953,2000),(1953,2018),(1980,2018)):
        k=(am[:,0]>=a0)&(am[:,0]<=a1); x,yv=am[k,0],am[k,1]*1000; P,C=np.polyfit(x,yv,1,cov=True); print('  tendencia',a0,a1,'%.2f ± %.2f mm/año n=%d'%(P[0],np.sqrt(C[0,0]),k.sum()))
    for y in (1982,1983,1987,1997,1998): 
        v=Z[Y==y]; print('  ',y,'anom %.2f'%(np.nanmean(v)-msl) if np.isfinite(v).any() else '',end='')
    print()
    if s=='303':
        k=(Y>=1952)&(Y<=2014); print('faltante 1952-2014 %.1f%%'%(100*np.isnan(Z[k]).mean()))
# Rango máximo menos mínimo por ventana, Tumaco 1952-2014 (la ventana de 14.75 días da la media de 3.45 m de Uninorte-CCCP, 2021, p. 74)
a=np.genfromtxt(ARCH['303'],delimiter=',',dtype=int); z=a[:,4]/1000.; z[a[:,4]<-1500]=np.nan
z=z[(a[:,0]>=1952)&(a[:,0]<=2014)]
for d in (1,7,14.75,29.5):
    n=int(round(d*24)); m=len(z)//n; w_=z[:m*n].reshape(m,n); g=np.isnan(w_).mean(1)<.1; r=np.nanmax(w_[g],1)-np.nanmin(w_[g],1)
    print('ventana',d,'días: media %.2f sd %.2f p10 %.2f p90 %.2f'%(r.mean(),r.std(),*np.percentile(r,[10,90])))
