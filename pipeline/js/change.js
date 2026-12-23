// Census change by area, from the "Income and population" tab of the master list. The unit counts are not here: they come from data.js.
// Each entry is [2015-19, 2020-24, margin of error on the change at 90% confidence]. Income is in 2024 dollars.
// Source: American Community Survey 5-year tables B01003, B19001 and B19013, with areas built from whole census tracts.
// "unsure" names a measure that depends on one tract, so it is shown as unclear.
window.CHANGE={
"Northern Liberties":{"pop": [10945, 12111, 0.119], "hh": [5290, 6648, 0.1095], "inc": [152138, 132649, 0.1181], "unsure": "inc"},
"Fishtown":{"pop": [8904, 8749, 0.1066], "hh": [3877, 4361, 0.0925], "inc": [100529, 128699, 0.2279]},
"South Kensington":{"pop": [8653, 10004, 0.1509], "hh": [3294, 5269, 0.1638], "inc": [70102, 106855, 0.3702]},
"Center City":{"pop": [69489, 76128, 0.0416], "hh": [39570, 48713, 0.0446], "inc": [101619, 98626, 0.0594]},
"Olde Richmond":{"pop": [6996, 6689, 0.1486], "hh": [2929, 3412, 0.1938], "inc": [88288, 101852, 0.2272]},
"Kensington":{"pop": [37436, 35306, 0.0783], "hh": [12688, 13590, 0.069], "inc": [29931, 40312, 0.2239]},
"Port Richmond":{"pop": [49405, 44125, 0.0854], "hh": [16569, 18230, 0.0798], "inc": [45049, 52331, 0.1731]},
"Northwest":{"pop": [146837, 153769, 0.0362], "hh": [62335, 70679, 0.0297], "inc": [69378, 75849, 0.0598]},
"Lower North":{"pop": [112112, 124678, 0.0553], "hh": [44400, 55009, 0.0452], "inc": [38045, 48852, 0.1274]},
"South Philadelphia":{"pop": [167370, 164776, 0.0345], "hh": [67847, 74460, 0.0285], "inc": [70412, 87846, 0.0594]},
"West Philadelphia":{"pop": [211194, 209625, 0.0332], "hh": [76538, 89343, 0.0309], "inc": [43497, 46411, 0.0578]},
"Southwest":{"pop": [73515, 70099, 0.0581], "hh": [26738, 30814, 0.0467], "inc": [41409, 40572, 0.0811]},
"Northeast":{"pop": [458727, 449351, 0.0226], "hh": [160934, 171594, 0.0191], "inc": [61450, 62035, 0.0377]},
"Upper North":{"pop": [217283, 214228, 0.0367], "hh": [78302, 87294, 0.0312], "inc": [42875, 49047, 0.0748]},
"Citywide":{"pop": [1579075, 1579706, 0.0123], "hh": [601337, 679428, 0.0105], "inc": [56459, 62196, 0.0231]}
};
