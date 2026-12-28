# بنية كل شخصية: قيم التشكيل من مكتبة التشريح، ثم الرأس واليد والانحناء والطول والوقفة.
M='measure/measure-'
BODY={
 # أم ليلى، في الخمسين: قصيرة ممتلئة، ورك عريض، عنق قصير، كتفان مستديرتان
 'layla':dict(tall=1.56,loose=.13,cuff=.20,fold=.022,flare=.10,fall=.99,head=1.20,hand=1.0,foot=1.02,front=.16,side=.10,stoop=.035,morph={M+'upperleg-height-decr':1.,M+'lowerleg-height-decr':1.,M+'hips-circ-incr':1.2,M+'waist-circ-incr':1.2,M+'bust-circ-incr':.8,M+'thigh-circ-incr':1.,M+'neck-height-decr':.5,M+'shoulder-dist-incr':.25,M+'neck-circ-incr':.5,M+'upperarm-circ-incr':1.1,M+'upperarm-length-decr':.6,'stomach/stomach-pregnant-incr':.25},arms=[(-.06,.10,(.66,-.30,.60)),(-.06,.10,(.70,-.20,.70))]),
 # أم يوسف، في الثلاثين: طويلة نحيلة، عنق طويل، كتفان ضيقتان، ساقان طويلتان
 'yusuf':dict(tall=1.74,loose=.09,cuff=.17,fold=.045,bend=-.3,flare=.22,fall=.985,head=1.05,hand=1.0,foot=1.0,front=.0,side=-.03,morph={M+'upperleg-height-incr':1.,M+'lowerleg-height-incr':1.,M+'waist-circ-decr':.9,M+'hips-circ-decr':.5,M+'neck-height-incr':.8,M+'neck-circ-decr':.7,M+'shoulder-dist-incr':.35,M+'upperarm-circ-decr':.8,M+'upperarm-length-incr':.5,M+'lowerarm-length-incr':.4},arms=[(.0,.0,None),(-.1,.05,(.60,-.10,.62))]),
 # أبو ناصر، في الستين: عريض الكتفين، بطن بارز، عنق غليظ، يدان كبيرتان، ظهر منحنٍ قليلًا
 'nasser':dict(tall=1.76,loose=.13,cuff=.30,fold=.03,melt=10,head=1.10,hand=1.12,foot=1.14,front=.16,side=.08,stoop=.085,down=.17,bend=-.42,flare=.02,fall=.992,arms=[(-.05,.04,None),(-.05,.04,None)],leg=.10,morph={M+'shoulder-dist-incr':.6,M+'frontchest-dist-incr':1.,M+'waist-circ-incr':1.4,M+'hips-circ-incr':.5,'stomach/stomach-pregnant-incr':.85,M+'neck-circ-incr':1.2,M+'neck-height-decr':1.,M+'upperarm-circ-incr':.8,M+'wrist-circ-incr':1.,M+'upperleg-height-decr':.8,M+'lowerleg-height-decr':.5}),
}
