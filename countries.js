// name | continent | name in map data (if different) | other accepted answers
const COUNTRIES = [
["Algeria","AF"],["Angola","AF"],["Benin","AF"],["Botswana","AF"],["Burkina Faso","AF","","burkina"],
["Burundi","AF"],["Cabo Verde","AF","","cape verde"],["Cameroon","AF"],
["Central African Republic","AF","Central African Rep.","car","central africa"],["Chad","AF"],["Comoros","AF"],
["DR Congo","AF","Dem. Rep. Congo","democratic republic of the congo","drc","congo kinshasa","zaire","democratic republic of congo","drcongo"],
["Republic of the Congo","AF","Congo","congo","congo brazzaville","republic of congo"],
["Djibouti","AF"],["Egypt","AF"],["Equatorial Guinea","AF","Eq. Guinea"],["Eritrea","AF"],
["Eswatini","AF","eSwatini","swaziland"],["Ethiopia","AF"],["Gabon","AF"],["Gambia","AF"],["Ghana","AF"],
["Guinea","AF"],["Guinea-Bissau","AF"],["Ivory Coast","AF","Côte d'Ivoire","cote d ivoire","cote divoire"],
["Kenya","AF"],["Lesotho","AF"],["Liberia","AF"],["Libya","AF"],["Madagascar","AF"],["Malawi","AF"],["Mali","AF"],
["Mauritania","AF"],["Mauritius","AF"],["Morocco","AF"],["Mozambique","AF"],["Namibia","AF"],["Niger","AF"],
["Nigeria","AF"],["Rwanda","AF"],["São Tomé and Príncipe","AF","São Tomé and Principe","sao tome","sao tome and principe"],
["Senegal","AF"],["Seychelles","AF"],["Sierra Leone","AF"],["Somalia","AF"],["South Africa","AF"],
["South Sudan","AF","S. Sudan"],["Sudan","AF"],["Tanzania","AF"],["Togo","AF"],["Tunisia","AF"],["Uganda","AF"],
["Zambia","AF"],["Zimbabwe","AF"],

["Albania","EU"],["Andorra","EU"],["Austria","EU"],["Belarus","EU"],["Belgium","EU"],
["Bosnia and Herzegovina","EU","Bosnia and Herz.","bosnia","bosnia herzegovina"],["Bulgaria","EU"],["Croatia","EU"],
["Cyprus","EU"],["Czechia","EU","","czech republic"],["Denmark","EU"],["Estonia","EU"],["Finland","EU"],["France","EU"],
["Germany","EU"],["Greece","EU"],["Hungary","EU"],["Iceland","EU"],["Ireland","EU"],["Italy","EU"],["Kosovo","EU"],
["Latvia","EU"],["Liechtenstein","EU"],["Lithuania","EU"],["Luxembourg","EU"],["Malta","EU"],["Moldova","EU"],
["Monaco","EU"],["Montenegro","EU"],["Netherlands","EU","","holland"],["North Macedonia","EU","Macedonia","macedonia"],
["Norway","EU"],["Poland","EU"],["Portugal","EU"],["Romania","EU"],["Russia","EU","","russian federation"],
["San Marino","EU"],["Serbia","EU"],["Slovakia","EU"],["Slovenia","EU"],["Spain","EU"],["Sweden","EU"],
["Switzerland","EU"],["Ukraine","EU"],["United Kingdom","EU","","uk","great britain","britain","england"],
["Vatican City","EU","Vatican","vatican","holy see"],

["Afghanistan","AS"],["Armenia","AS"],["Azerbaijan","AS"],["Bahrain","AS"],["Bangladesh","AS"],["Bhutan","AS"],
["Brunei","AS"],["Cambodia","AS"],["China","AS"],["Georgia","AS"],["India","AS"],["Indonesia","AS"],["Iran","AS"],
["Iraq","AS"],["Israel","AS"],["Japan","AS"],["Jordan","AS"],["Kazakhstan","AS"],["Kuwait","AS"],["Kyrgyzstan","AS"],
["Laos","AS"],["Lebanon","AS"],["Malaysia","AS"],["Maldives","AS"],["Mongolia","AS"],["Myanmar","AS","","burma"],
["Nepal","AS"],["North Korea","AS"],["Oman","AS"],["Pakistan","AS"],["Philippines","AS"],["Qatar","AS"],
["Saudi Arabia","AS"],["Singapore","AS"],["South Korea","AS"],["Sri Lanka","AS"],["Syria","AS"],["Taiwan","AS"],
["Tajikistan","AS"],["Thailand","AS"],["Timor-Leste","AS","","east timor"],["Turkey","AS","","turkiye"],
["Turkmenistan","AS"],["United Arab Emirates","AS","","uae","emirates"],["Uzbekistan","AS"],["Vietnam","AS"],["Yemen","AS"],

["Antigua and Barbuda","NA","Antigua and Barb.","antigua"],["Bahamas","NA"],["Barbados","NA"],["Belize","NA"],
["Canada","NA"],["Costa Rica","NA"],["Cuba","NA"],["Dominica","NA"],["Dominican Republic","NA","Dominican Rep."],
["El Salvador","NA","","salvador"],["Grenada","NA"],["Guatemala","NA"],["Haiti","NA"],["Honduras","NA"],["Jamaica","NA"],
["Mexico","NA"],["Nicaragua","NA"],["Panama","NA"],["Saint Kitts and Nevis","NA","St. Kitts and Nevis","saint kitts","st kitts"],
["Saint Lucia","NA"],["Saint Vincent and the Grenadines","NA","St. Vin. and Gren.","saint vincent","st vincent"],
["Trinidad and Tobago","NA","","trinidad"],
["United States","NA","United States of America","usa","us","united states of america","america"],

["Argentina","SA"],["Bolivia","SA"],["Brazil","SA"],["Chile","SA"],["Colombia","SA"],["Ecuador","SA"],["Guyana","SA"],
["Paraguay","SA"],["Peru","SA"],["Suriname","SA"],["Uruguay","SA"],["Venezuela","SA"],

["Australia","OC"],["Fiji","OC"],["Kiribati","OC"],["Marshall Islands","OC","Marshall Is."],["Micronesia","OC"],
["Nauru","OC"],["New Zealand","OC"],["Palau","OC"],["Papua New Guinea","OC","","png"],["Samoa","OC"],
["Solomon Islands","OC","Solomon Is."],["Tonga","OC"],["Tuvalu","OC"],["Vanuatu","OC"]
];

// ISO codes, used for the flag images in flags/
const CODES = {"Algeria":"dz","Angola":"ao","Benin":"bj","Botswana":"bw","Burkina Faso":"bf","Burundi":"bi","Cabo Verde":"cv","Cameroon":"cm","Central African Republic":"cf","Chad":"td","Comoros":"km","DR Congo":"cd","Republic of the Congo":"cg","Djibouti":"dj","Egypt":"eg","Equatorial Guinea":"gq","Eritrea":"er","Eswatini":"sz","Ethiopia":"et","Gabon":"ga","Gambia":"gm","Ghana":"gh","Guinea":"gn","Guinea-Bissau":"gw","Ivory Coast":"ci","Kenya":"ke","Lesotho":"ls","Liberia":"lr","Libya":"ly","Madagascar":"mg","Malawi":"mw","Mali":"ml","Mauritania":"mr","Mauritius":"mu","Morocco":"ma","Mozambique":"mz","Namibia":"na","Niger":"ne","Nigeria":"ng","Rwanda":"rw","São Tomé and Príncipe":"st","Senegal":"sn","Seychelles":"sc","Sierra Leone":"sl","Somalia":"so","South Africa":"za","South Sudan":"ss","Sudan":"sd","Tanzania":"tz","Togo":"tg","Tunisia":"tn","Uganda":"ug","Zambia":"zm","Zimbabwe":"zw",
"Albania":"al","Andorra":"ad","Austria":"at","Belarus":"by","Belgium":"be","Bosnia and Herzegovina":"ba","Bulgaria":"bg","Croatia":"hr","Cyprus":"cy","Czechia":"cz","Denmark":"dk","Estonia":"ee","Finland":"fi","France":"fr","Germany":"de","Greece":"gr","Hungary":"hu","Iceland":"is","Ireland":"ie","Italy":"it","Kosovo":"xk","Latvia":"lv","Liechtenstein":"li","Lithuania":"lt","Luxembourg":"lu","Malta":"mt","Moldova":"md","Monaco":"mc","Montenegro":"me","Netherlands":"nl","North Macedonia":"mk","Norway":"no","Poland":"pl","Portugal":"pt","Romania":"ro","Russia":"ru","San Marino":"sm","Serbia":"rs","Slovakia":"sk","Slovenia":"si","Spain":"es","Sweden":"se","Switzerland":"ch","Ukraine":"ua","United Kingdom":"gb","Vatican City":"va",
"Afghanistan":"af","Armenia":"am","Azerbaijan":"az","Bahrain":"bh","Bangladesh":"bd","Bhutan":"bt","Brunei":"bn","Cambodia":"kh","China":"cn","Georgia":"ge","India":"in","Indonesia":"id","Iran":"ir","Iraq":"iq","Israel":"il","Japan":"jp","Jordan":"jo","Kazakhstan":"kz","Kuwait":"kw","Kyrgyzstan":"kg","Laos":"la","Lebanon":"lb","Malaysia":"my","Maldives":"mv","Mongolia":"mn","Myanmar":"mm","Nepal":"np","North Korea":"kp","Oman":"om","Pakistan":"pk","Philippines":"ph","Qatar":"qa","Saudi Arabia":"sa","Singapore":"sg","South Korea":"kr","Sri Lanka":"lk","Syria":"sy","Taiwan":"tw","Tajikistan":"tj","Thailand":"th","Timor-Leste":"tl","Turkey":"tr","Turkmenistan":"tm","United Arab Emirates":"ae","Uzbekistan":"uz","Vietnam":"vn","Yemen":"ye",
"Antigua and Barbuda":"ag","Bahamas":"bs","Barbados":"bb","Belize":"bz","Canada":"ca","Costa Rica":"cr","Cuba":"cu","Dominica":"dm","Dominican Republic":"do","El Salvador":"sv","Grenada":"gd","Guatemala":"gt","Haiti":"ht","Honduras":"hn","Jamaica":"jm","Mexico":"mx","Nicaragua":"ni","Panama":"pa","Saint Kitts and Nevis":"kn","Saint Lucia":"lc","Saint Vincent and the Grenadines":"vc","Trinidad and Tobago":"tt","United States":"us",
"Argentina":"ar","Bolivia":"bo","Brazil":"br","Chile":"cl","Colombia":"co","Ecuador":"ec","Guyana":"gy","Paraguay":"py","Peru":"pe","Suriname":"sr","Uruguay":"uy","Venezuela":"ve",
"Australia":"au","Fiji":"fj","Kiribati":"ki","Marshall Islands":"mh","Micronesia":"fm","Nauru":"nr","New Zealand":"nz","Palau":"pw","Papua New Guinea":"pg","Samoa":"ws","Solomon Islands":"sb","Tonga":"to","Tuvalu":"tv","Vanuatu":"vu"};
