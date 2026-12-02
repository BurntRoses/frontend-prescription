import {collectionImages} from './effect-collection-images';

export const collectionWorks=[
 {id:'teapot',number:'1982.362a, b',title:'梅花式茶壶',shortTitle:'茶壶',period:'17 世纪初',material:'宜兴炻器',dimensions:'高 9.5 cm',image:collectionImages.teapot,source:'https://www.metmuseum.org/art/collection/search/42323',look:'沿壶盖和壶身观察花瓣状轮廓，再看壶嘴和把手如何接入。'},
 {id:'bell',number:'1988.20.8',title:'陶甬钟模型',shortTitle:'甬钟',period:'公元前 5 世纪',material:'陶器',dimensions:'高 35.6 cm · 宽 15.2 cm',image:collectionImages.bell,source:'https://www.metmuseum.org/art/collection/search/44519',look:'从上方的长柄向下读到钟口，对比纵向轮廓和钟身的分区。'},
 {id:'screen',number:'79.2.1306',title:'青花仙人山水桌屏',shortTitle:'桌屏',period:'18 世纪',material:'景德镇釉下青花瓷',dimensions:'高 25.7 cm · 宽 10.8 cm · 深 5.1 cm',image:collectionImages.screen,source:'https://www.metmuseum.org/art/collection/search/40518',look:'先辨人物与山石，再看钴蓝线条与留白如何区分近处和远景。'},
] as const;

export type CollectionWork=typeof collectionWorks[number];
export type CollectionId=CollectionWork['id'];
