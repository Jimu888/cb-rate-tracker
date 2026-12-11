import csv, json
import os
D=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'data')+'/'
def rd(n): return list(csv.DictReader(open(D+n)))
num=lambda s: None if s=='' else (float(s) if ('.' in s) else int(s))
banks=[[r['code'],r['name'],num(r['policy_rate_pct']),r['last_change_date'],num(r['last_change_bp']),r['observed']] for r in rd('bank_decisions.csv')]
mon=rd('monthly_hike_breadth.csv')
monthly_raw=[[r['month'],int(r['hike_count_of_38']),None,num(r['gold_monthly_avg_usd'])] for r in mon if r['month']<='2026-10']
btc_end=[num(r['btc_month_end_usd']) for r in mon if r['month']<='2026-10']
extra=[[r['month'],int(r['hike_count_of_38']),num(r['btc_month_end_usd']),num(r['gold_monthly_avg_usd']),r['provisional']=='1'] for r in mon if r['month']>'2026-10']
dl=rd('daily_zq_net_pricing.csv')
net=[num(r['zqz26_net_bp']) for r in dl]
btc=[num(r['btc_usd']) for r in dl]
p27=[num(r['zqz27_price']) for r in dl]
from datetime import date
base=date(2025,12,1)
idx=lambda s:(date.fromisoformat(s)-base).days
q=[idx(r['date']) for r in dl if r['futures_quote_actual']=='1']
roll=rd('rolling_12m_net_pricing.csv')
rb=date(2018,1,1)
ridx=[(date.fromisoformat(r['date'])-rb).days for r in roll]
out={
 'bankRaw':banks,'monthlyRaw':monthly_raw,'btcEnd':btc_end,'monthlyExtra':extra,
 'net':net,'btc':btc,'p27':p27,'qOffsets':q,
 'rollIdx':ridx,'rollNet':[num(r['net_bp']) for r in roll],'rollBtc':[num(r['btc_usd']) for r in roll],
 'rollHor':[int(r['horizon_months']) for r in roll],'rollEffr':[num(r['effr_pct']) for r in roll],
}
js='// Generated from data/*.csv by build.mjs — do not edit by hand.\n'
for k,v in out.items(): js+=f'export const {k}={json.dumps(v,ensure_ascii=False,separators=(",",":"))};\n'
open(os.path.join(os.path.dirname(D.rstrip('/')),'src','data.generated.js'),'w').write(js)
print({k:len(v) for k,v in out.items()}, extra)
