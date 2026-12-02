export type ChartKind='area'|'bar'|'line'|'pie';
export type ChartRow={id:string;label:string;values:Record<string,number>};
export type ChartSeries={id:string;label:string;color:string;unit:string;decimals:number};
export type ChartDefinition={name:string;title:string;dimension:string;series:ChartSeries[];seed:ChartRow[]};

/** Published example values; labels and business workflows are adapted locally. */
export const chartDefinitions:Record<ChartKind,ChartDefinition>={
  "area": {
    "name": "AreaChart",
    "title": "访问趋势",
    "dimension": "日期",
    "series": [
      {
        "id": "desktop",
        "label": "桌面端",
        "color": "#8884d8",
        "unit": "次",
        "decimals": 0
      },
      {
        "id": "mobile",
        "label": "移动端",
        "color": "#82ca9d",
        "unit": "次",
        "decimals": 0
      }
    ],
    "seed": [
      {
        "id": "2024-04-01",
        "label": "2024-04-01",
        "values": {
          "desktop": 222,
          "mobile": 150
        }
      },
      {
        "id": "2024-04-02",
        "label": "2024-04-02",
        "values": {
          "desktop": 97,
          "mobile": 180
        }
      },
      {
        "id": "2024-04-03",
        "label": "2024-04-03",
        "values": {
          "desktop": 167,
          "mobile": 120
        }
      },
      {
        "id": "2024-04-04",
        "label": "2024-04-04",
        "values": {
          "desktop": 242,
          "mobile": 260
        }
      },
      {
        "id": "2024-04-05",
        "label": "2024-04-05",
        "values": {
          "desktop": 373,
          "mobile": 290
        }
      },
      {
        "id": "2024-04-06",
        "label": "2024-04-06",
        "values": {
          "desktop": 301,
          "mobile": 340
        }
      },
      {
        "id": "2024-04-07",
        "label": "2024-04-07",
        "values": {
          "desktop": 245,
          "mobile": 180
        }
      },
      {
        "id": "2024-04-08",
        "label": "2024-04-08",
        "values": {
          "desktop": 409,
          "mobile": 320
        }
      },
      {
        "id": "2024-04-09",
        "label": "2024-04-09",
        "values": {
          "desktop": 59,
          "mobile": 110
        }
      },
      {
        "id": "2024-04-10",
        "label": "2024-04-10",
        "values": {
          "desktop": 261,
          "mobile": 190
        }
      },
      {
        "id": "2024-04-11",
        "label": "2024-04-11",
        "values": {
          "desktop": 327,
          "mobile": 350
        }
      },
      {
        "id": "2024-04-12",
        "label": "2024-04-12",
        "values": {
          "desktop": 292,
          "mobile": 210
        }
      },
      {
        "id": "2024-04-13",
        "label": "2024-04-13",
        "values": {
          "desktop": 342,
          "mobile": 380
        }
      },
      {
        "id": "2024-04-14",
        "label": "2024-04-14",
        "values": {
          "desktop": 137,
          "mobile": 220
        }
      },
      {
        "id": "2024-04-15",
        "label": "2024-04-15",
        "values": {
          "desktop": 120,
          "mobile": 170
        }
      },
      {
        "id": "2024-04-16",
        "label": "2024-04-16",
        "values": {
          "desktop": 138,
          "mobile": 190
        }
      },
      {
        "id": "2024-04-17",
        "label": "2024-04-17",
        "values": {
          "desktop": 446,
          "mobile": 360
        }
      },
      {
        "id": "2024-04-18",
        "label": "2024-04-18",
        "values": {
          "desktop": 364,
          "mobile": 410
        }
      },
      {
        "id": "2024-04-19",
        "label": "2024-04-19",
        "values": {
          "desktop": 243,
          "mobile": 180
        }
      },
      {
        "id": "2024-04-20",
        "label": "2024-04-20",
        "values": {
          "desktop": 89,
          "mobile": 150
        }
      },
      {
        "id": "2024-04-21",
        "label": "2024-04-21",
        "values": {
          "desktop": 137,
          "mobile": 200
        }
      },
      {
        "id": "2024-04-22",
        "label": "2024-04-22",
        "values": {
          "desktop": 224,
          "mobile": 170
        }
      },
      {
        "id": "2024-04-23",
        "label": "2024-04-23",
        "values": {
          "desktop": 138,
          "mobile": 230
        }
      },
      {
        "id": "2024-04-24",
        "label": "2024-04-24",
        "values": {
          "desktop": 387,
          "mobile": 290
        }
      },
      {
        "id": "2024-04-25",
        "label": "2024-04-25",
        "values": {
          "desktop": 215,
          "mobile": 250
        }
      },
      {
        "id": "2024-04-26",
        "label": "2024-04-26",
        "values": {
          "desktop": 75,
          "mobile": 130
        }
      },
      {
        "id": "2024-04-27",
        "label": "2024-04-27",
        "values": {
          "desktop": 383,
          "mobile": 420
        }
      },
      {
        "id": "2024-04-28",
        "label": "2024-04-28",
        "values": {
          "desktop": 122,
          "mobile": 180
        }
      },
      {
        "id": "2024-04-29",
        "label": "2024-04-29",
        "values": {
          "desktop": 315,
          "mobile": 240
        }
      },
      {
        "id": "2024-04-30",
        "label": "2024-04-30",
        "values": {
          "desktop": 454,
          "mobile": 380
        }
      },
      {
        "id": "2024-05-01",
        "label": "2024-05-01",
        "values": {
          "desktop": 165,
          "mobile": 220
        }
      },
      {
        "id": "2024-05-02",
        "label": "2024-05-02",
        "values": {
          "desktop": 293,
          "mobile": 310
        }
      },
      {
        "id": "2024-05-03",
        "label": "2024-05-03",
        "values": {
          "desktop": 247,
          "mobile": 190
        }
      },
      {
        "id": "2024-05-04",
        "label": "2024-05-04",
        "values": {
          "desktop": 385,
          "mobile": 420
        }
      },
      {
        "id": "2024-05-05",
        "label": "2024-05-05",
        "values": {
          "desktop": 481,
          "mobile": 390
        }
      },
      {
        "id": "2024-05-06",
        "label": "2024-05-06",
        "values": {
          "desktop": 498,
          "mobile": 520
        }
      },
      {
        "id": "2024-05-07",
        "label": "2024-05-07",
        "values": {
          "desktop": 388,
          "mobile": 300
        }
      },
      {
        "id": "2024-05-08",
        "label": "2024-05-08",
        "values": {
          "desktop": 149,
          "mobile": 210
        }
      },
      {
        "id": "2024-05-09",
        "label": "2024-05-09",
        "values": {
          "desktop": 227,
          "mobile": 180
        }
      },
      {
        "id": "2024-05-10",
        "label": "2024-05-10",
        "values": {
          "desktop": 293,
          "mobile": 330
        }
      },
      {
        "id": "2024-05-11",
        "label": "2024-05-11",
        "values": {
          "desktop": 335,
          "mobile": 270
        }
      },
      {
        "id": "2024-05-12",
        "label": "2024-05-12",
        "values": {
          "desktop": 197,
          "mobile": 240
        }
      },
      {
        "id": "2024-05-13",
        "label": "2024-05-13",
        "values": {
          "desktop": 197,
          "mobile": 160
        }
      },
      {
        "id": "2024-05-14",
        "label": "2024-05-14",
        "values": {
          "desktop": 448,
          "mobile": 490
        }
      },
      {
        "id": "2024-05-15",
        "label": "2024-05-15",
        "values": {
          "desktop": 473,
          "mobile": 380
        }
      },
      {
        "id": "2024-05-16",
        "label": "2024-05-16",
        "values": {
          "desktop": 338,
          "mobile": 400
        }
      },
      {
        "id": "2024-05-17",
        "label": "2024-05-17",
        "values": {
          "desktop": 499,
          "mobile": 420
        }
      },
      {
        "id": "2024-05-18",
        "label": "2024-05-18",
        "values": {
          "desktop": 315,
          "mobile": 350
        }
      },
      {
        "id": "2024-05-19",
        "label": "2024-05-19",
        "values": {
          "desktop": 235,
          "mobile": 180
        }
      },
      {
        "id": "2024-05-20",
        "label": "2024-05-20",
        "values": {
          "desktop": 177,
          "mobile": 230
        }
      },
      {
        "id": "2024-05-21",
        "label": "2024-05-21",
        "values": {
          "desktop": 82,
          "mobile": 140
        }
      },
      {
        "id": "2024-05-22",
        "label": "2024-05-22",
        "values": {
          "desktop": 81,
          "mobile": 120
        }
      },
      {
        "id": "2024-05-23",
        "label": "2024-05-23",
        "values": {
          "desktop": 252,
          "mobile": 290
        }
      },
      {
        "id": "2024-05-24",
        "label": "2024-05-24",
        "values": {
          "desktop": 294,
          "mobile": 220
        }
      },
      {
        "id": "2024-05-25",
        "label": "2024-05-25",
        "values": {
          "desktop": 201,
          "mobile": 250
        }
      },
      {
        "id": "2024-05-26",
        "label": "2024-05-26",
        "values": {
          "desktop": 213,
          "mobile": 170
        }
      },
      {
        "id": "2024-05-27",
        "label": "2024-05-27",
        "values": {
          "desktop": 420,
          "mobile": 460
        }
      },
      {
        "id": "2024-05-28",
        "label": "2024-05-28",
        "values": {
          "desktop": 233,
          "mobile": 190
        }
      },
      {
        "id": "2024-05-29",
        "label": "2024-05-29",
        "values": {
          "desktop": 78,
          "mobile": 130
        }
      },
      {
        "id": "2024-05-30",
        "label": "2024-05-30",
        "values": {
          "desktop": 340,
          "mobile": 280
        }
      },
      {
        "id": "2024-05-31",
        "label": "2024-05-31",
        "values": {
          "desktop": 178,
          "mobile": 230
        }
      },
      {
        "id": "2024-06-01",
        "label": "2024-06-01",
        "values": {
          "desktop": 178,
          "mobile": 200
        }
      },
      {
        "id": "2024-06-02",
        "label": "2024-06-02",
        "values": {
          "desktop": 470,
          "mobile": 410
        }
      },
      {
        "id": "2024-06-03",
        "label": "2024-06-03",
        "values": {
          "desktop": 103,
          "mobile": 160
        }
      },
      {
        "id": "2024-06-04",
        "label": "2024-06-04",
        "values": {
          "desktop": 439,
          "mobile": 380
        }
      },
      {
        "id": "2024-06-05",
        "label": "2024-06-05",
        "values": {
          "desktop": 88,
          "mobile": 140
        }
      },
      {
        "id": "2024-06-06",
        "label": "2024-06-06",
        "values": {
          "desktop": 294,
          "mobile": 250
        }
      },
      {
        "id": "2024-06-07",
        "label": "2024-06-07",
        "values": {
          "desktop": 323,
          "mobile": 370
        }
      },
      {
        "id": "2024-06-08",
        "label": "2024-06-08",
        "values": {
          "desktop": 385,
          "mobile": 320
        }
      },
      {
        "id": "2024-06-09",
        "label": "2024-06-09",
        "values": {
          "desktop": 438,
          "mobile": 480
        }
      },
      {
        "id": "2024-06-10",
        "label": "2024-06-10",
        "values": {
          "desktop": 155,
          "mobile": 200
        }
      },
      {
        "id": "2024-06-11",
        "label": "2024-06-11",
        "values": {
          "desktop": 92,
          "mobile": 150
        }
      },
      {
        "id": "2024-06-12",
        "label": "2024-06-12",
        "values": {
          "desktop": 492,
          "mobile": 420
        }
      },
      {
        "id": "2024-06-13",
        "label": "2024-06-13",
        "values": {
          "desktop": 81,
          "mobile": 130
        }
      },
      {
        "id": "2024-06-14",
        "label": "2024-06-14",
        "values": {
          "desktop": 426,
          "mobile": 380
        }
      },
      {
        "id": "2024-06-15",
        "label": "2024-06-15",
        "values": {
          "desktop": 307,
          "mobile": 350
        }
      },
      {
        "id": "2024-06-16",
        "label": "2024-06-16",
        "values": {
          "desktop": 371,
          "mobile": 310
        }
      },
      {
        "id": "2024-06-17",
        "label": "2024-06-17",
        "values": {
          "desktop": 475,
          "mobile": 520
        }
      },
      {
        "id": "2024-06-18",
        "label": "2024-06-18",
        "values": {
          "desktop": 107,
          "mobile": 170
        }
      },
      {
        "id": "2024-06-19",
        "label": "2024-06-19",
        "values": {
          "desktop": 341,
          "mobile": 290
        }
      },
      {
        "id": "2024-06-20",
        "label": "2024-06-20",
        "values": {
          "desktop": 408,
          "mobile": 450
        }
      },
      {
        "id": "2024-06-21",
        "label": "2024-06-21",
        "values": {
          "desktop": 169,
          "mobile": 210
        }
      },
      {
        "id": "2024-06-22",
        "label": "2024-06-22",
        "values": {
          "desktop": 317,
          "mobile": 270
        }
      },
      {
        "id": "2024-06-23",
        "label": "2024-06-23",
        "values": {
          "desktop": 480,
          "mobile": 530
        }
      },
      {
        "id": "2024-06-24",
        "label": "2024-06-24",
        "values": {
          "desktop": 132,
          "mobile": 180
        }
      },
      {
        "id": "2024-06-25",
        "label": "2024-06-25",
        "values": {
          "desktop": 141,
          "mobile": 190
        }
      },
      {
        "id": "2024-06-26",
        "label": "2024-06-26",
        "values": {
          "desktop": 434,
          "mobile": 380
        }
      },
      {
        "id": "2024-06-27",
        "label": "2024-06-27",
        "values": {
          "desktop": 448,
          "mobile": 490
        }
      },
      {
        "id": "2024-06-28",
        "label": "2024-06-28",
        "values": {
          "desktop": 149,
          "mobile": 200
        }
      },
      {
        "id": "2024-06-29",
        "label": "2024-06-29",
        "values": {
          "desktop": 103,
          "mobile": 160
        }
      },
      {
        "id": "2024-06-30",
        "label": "2024-06-30",
        "values": {
          "desktop": 446,
          "mobile": 400
        }
      }
    ]
  },
  "bar": {
    "name": "BarChart",
    "title": "渠道净额",
    "dimension": "期数",
    "series": [
      {
        "id": "uv",
        "label": "线上",
        "color": "#82ca9d",
        "unit": "元",
        "decimals": 0
      },
      {
        "id": "pv",
        "label": "门店",
        "color": "#8884d8",
        "unit": "元",
        "decimals": 0
      }
    ],
    "seed": [
      {
        "id": "bar-1",
        "label": "第1期",
        "values": {
          "uv": 300,
          "pv": 456
        }
      },
      {
        "id": "bar-2",
        "label": "第2期",
        "values": {
          "uv": -145,
          "pv": 230
        }
      },
      {
        "id": "bar-3",
        "label": "第3期",
        "values": {
          "uv": -100,
          "pv": 345
        }
      },
      {
        "id": "bar-4",
        "label": "第4期",
        "values": {
          "uv": -8,
          "pv": 450
        }
      },
      {
        "id": "bar-5",
        "label": "第5期",
        "values": {
          "uv": 100,
          "pv": 321
        }
      },
      {
        "id": "bar-6",
        "label": "第6期",
        "values": {
          "uv": 9,
          "pv": 235
        }
      },
      {
        "id": "bar-7",
        "label": "第7期",
        "values": {
          "uv": 53,
          "pv": 267
        }
      },
      {
        "id": "bar-8",
        "label": "第8期",
        "values": {
          "uv": 252,
          "pv": -378
        }
      },
      {
        "id": "bar-9",
        "label": "第9期",
        "values": {
          "uv": 79,
          "pv": -210
        }
      },
      {
        "id": "bar-10",
        "label": "第10期",
        "values": {
          "uv": 294,
          "pv": -23
        }
      },
      {
        "id": "bar-12",
        "label": "第12期",
        "values": {
          "uv": 43,
          "pv": 45
        }
      },
      {
        "id": "bar-13",
        "label": "第13期",
        "values": {
          "uv": -74,
          "pv": 90
        }
      },
      {
        "id": "bar-14",
        "label": "第14期",
        "values": {
          "uv": -71,
          "pv": 130
        }
      },
      {
        "id": "bar-15",
        "label": "第15期",
        "values": {
          "uv": -117,
          "pv": 11
        }
      },
      {
        "id": "bar-16",
        "label": "第16期",
        "values": {
          "uv": -186,
          "pv": 107
        }
      },
      {
        "id": "bar-17",
        "label": "第17期",
        "values": {
          "uv": -16,
          "pv": 926
        }
      },
      {
        "id": "bar-18",
        "label": "第18期",
        "values": {
          "uv": -125,
          "pv": 653
        }
      },
      {
        "id": "bar-19",
        "label": "第19期",
        "values": {
          "uv": 222,
          "pv": 366
        }
      },
      {
        "id": "bar-20",
        "label": "第20期",
        "values": {
          "uv": 372,
          "pv": 486
        }
      },
      {
        "id": "bar-21",
        "label": "第21期",
        "values": {
          "uv": 182,
          "pv": 512
        }
      },
      {
        "id": "bar-22",
        "label": "第22期",
        "values": {
          "uv": 164,
          "pv": 302
        }
      },
      {
        "id": "bar-23",
        "label": "第23期",
        "values": {
          "uv": 316,
          "pv": 425
        }
      },
      {
        "id": "bar-24",
        "label": "第24期",
        "values": {
          "uv": 131,
          "pv": 467
        }
      },
      {
        "id": "bar-25",
        "label": "第25期",
        "values": {
          "uv": 291,
          "pv": -190
        }
      },
      {
        "id": "bar-26",
        "label": "第26期",
        "values": {
          "uv": -47,
          "pv": 194
        }
      },
      {
        "id": "bar-27",
        "label": "第27期",
        "values": {
          "uv": -415,
          "pv": 371
        }
      },
      {
        "id": "bar-28",
        "label": "第28期",
        "values": {
          "uv": -182,
          "pv": 376
        }
      },
      {
        "id": "bar-29",
        "label": "第29期",
        "values": {
          "uv": -93,
          "pv": 295
        }
      },
      {
        "id": "bar-30",
        "label": "第30期",
        "values": {
          "uv": -99,
          "pv": 322
        }
      },
      {
        "id": "bar-31",
        "label": "第31期",
        "values": {
          "uv": -52,
          "pv": 246
        }
      },
      {
        "id": "bar-32",
        "label": "第32期",
        "values": {
          "uv": 154,
          "pv": 33
        }
      },
      {
        "id": "bar-33",
        "label": "第33期",
        "values": {
          "uv": 205,
          "pv": 354
        }
      },
      {
        "id": "bar-34",
        "label": "第34期",
        "values": {
          "uv": 70,
          "pv": 258
        }
      },
      {
        "id": "bar-35",
        "label": "第35期",
        "values": {
          "uv": -25,
          "pv": 359
        }
      },
      {
        "id": "bar-36",
        "label": "第36期",
        "values": {
          "uv": -59,
          "pv": 192
        }
      },
      {
        "id": "bar-37",
        "label": "第37期",
        "values": {
          "uv": -63,
          "pv": 464
        }
      },
      {
        "id": "bar-38",
        "label": "第38期",
        "values": {
          "uv": -91,
          "pv": -2
        }
      },
      {
        "id": "bar-39",
        "label": "第39期",
        "values": {
          "uv": -66,
          "pv": 154
        }
      },
      {
        "id": "bar-40",
        "label": "第40期",
        "values": {
          "uv": -50,
          "pv": 186
        }
      }
    ]
  },
  "line": {
    "name": "LineChart",
    "title": "投放成本",
    "dimension": "期数",
    "series": [
      {
        "id": "cost",
        "label": "单位成本",
        "color": "#8884d8",
        "unit": "元",
        "decimals": 2
      },
      {
        "id": "impression",
        "label": "曝光",
        "color": "#82ca9d",
        "unit": "次",
        "decimals": 0
      }
    ],
    "seed": [
      {
        "id": "line-1",
        "label": "第1期",
        "values": {
          "cost": 4.11,
          "impression": 100
        }
      },
      {
        "id": "line-2",
        "label": "第2期",
        "values": {
          "cost": 2.39,
          "impression": 120
        }
      },
      {
        "id": "line-3",
        "label": "第3期",
        "values": {
          "cost": 1.37,
          "impression": 150
        }
      },
      {
        "id": "line-4",
        "label": "第4期",
        "values": {
          "cost": 1.16,
          "impression": 180
        }
      },
      {
        "id": "line-5",
        "label": "第5期",
        "values": {
          "cost": 2.29,
          "impression": 200
        }
      },
      {
        "id": "line-6",
        "label": "第6期",
        "values": {
          "cost": 3.0,
          "impression": 499
        }
      },
      {
        "id": "line-7",
        "label": "第7期",
        "values": {
          "cost": 0.53,
          "impression": 50
        }
      },
      {
        "id": "line-8",
        "label": "第8期",
        "values": {
          "cost": 2.52,
          "impression": 100
        }
      },
      {
        "id": "line-9",
        "label": "第9期",
        "values": {
          "cost": 1.79,
          "impression": 200
        }
      },
      {
        "id": "line-10",
        "label": "第10期",
        "values": {
          "cost": 2.94,
          "impression": 222
        }
      },
      {
        "id": "line-11",
        "label": "第11期",
        "values": {
          "cost": 4.3,
          "impression": 210
        }
      },
      {
        "id": "line-12",
        "label": "第12期",
        "values": {
          "cost": 4.41,
          "impression": 300
        }
      },
      {
        "id": "line-13",
        "label": "第13期",
        "values": {
          "cost": 2.1,
          "impression": 50
        }
      },
      {
        "id": "line-14",
        "label": "第14期",
        "values": {
          "cost": 8.0,
          "impression": 190
        }
      },
      {
        "id": "line-15",
        "label": "第15期",
        "values": {
          "cost": 0.0,
          "impression": 300
        }
      },
      {
        "id": "line-16",
        "label": "第16期",
        "values": {
          "cost": 9.0,
          "impression": 400
        }
      },
      {
        "id": "line-17",
        "label": "第17期",
        "values": {
          "cost": 3.0,
          "impression": 200
        }
      },
      {
        "id": "line-18",
        "label": "第18期",
        "values": {
          "cost": 2.0,
          "impression": 50
        }
      },
      {
        "id": "line-19",
        "label": "第19期",
        "values": {
          "cost": 3.0,
          "impression": 100
        }
      },
      {
        "id": "line-20",
        "label": "第20期",
        "values": {
          "cost": 7.0,
          "impression": 100
        }
      }
    ]
  },
  "pie": {
    "name": "PieChart",
    "title": "访问来源",
    "dimension": "来源",
    "series": [
      {
        "id": "value",
        "label": "访问量",
        "color": "#8884d8",
        "unit": "次",
        "decimals": 0
      }
    ],
    "seed": [
      {
        "id": "pie-0",
        "label": "直接访问",
        "values": {
          "value": 400
        }
      },
      {
        "id": "pie-1",
        "label": "搜索",
        "values": {
          "value": 300
        }
      },
      {
        "id": "pie-2",
        "label": "推荐",
        "values": {
          "value": 300
        }
      },
      {
        "id": "pie-3",
        "label": "邮件",
        "values": {
          "value": 200
        }
      }
    ]
  }
};
export const chartKinds=Object.keys(chartDefinitions) as ChartKind[];
export const chartKind=(name:string):ChartKind=>chartKinds.find(kind=>chartDefinitions[kind].name===name)??'area';
