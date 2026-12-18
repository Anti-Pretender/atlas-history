/* Synchronous DEFLATE (RFC 1951) decoder for the catalog data payloads.
   The catalog data files are gzip-class compressed + base64 because the
   uncompressed Chinese JSON exceeds the GitHub upload request limit.
   window.__atlasInflateB64(b64) -> decoded UTF-8 string. */
(function(){
"use strict";
var LEN_BASE=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258];
var LEN_EXTRA=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0];
var DIST_BASE=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577];
var DIST_EXTRA=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
var CLEN_ORDER=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];

function buildTable(lengths){
  var maxLen=0,i;
  for(i=0;i<lengths.length;i++) if(lengths[i]>maxLen) maxLen=lengths[i];
  var counts=new Array(maxLen+1).fill(0);
  for(i=0;i<lengths.length;i++) if(lengths[i]) counts[lengths[i]]++;
  var offs=new Array(maxLen+1).fill(0);
  for(i=1;i<maxLen;i++) offs[i+1]=offs[i]+counts[i];
  var symbols=new Array(lengths.length);
  for(i=0;i<lengths.length;i++) if(lengths[i]) symbols[offs[lengths[i]]++]=i;
  return {counts:counts,symbols:symbols,maxLen:maxLen};
}

function inflate(bytes){
  var pos=0,bitBuf=0,bitCnt=0;
  var POW2=[1,2,4,8,16,32,64,128,256,512,1024,2048,4096,8192,16384,32768];
  function bits(n){
    while(bitCnt<n){ bitBuf+=bytes[pos++]*POW2[bitCnt]; bitCnt+=8; }
    var v=bitBuf%POW2[n]; bitBuf=(bitBuf-v)/POW2[n]; bitCnt-=n; return v;
  }
  function decode(table){
    var code=0,first=0,index=0;
    for(var len=1;len<=table.maxLen;len++){
      code|=bits(1);
      var count=table.counts[len];
      if(code-first<count) return table.symbols[index+(code-first)];
      index+=count; first=(first+count)<<1; code<<=1;
    }
    throw new Error("invalid huffman code");
  }
  var out=[];
  var bfinal=0;
  while(!bfinal){
    bfinal=bits(1);
    var btype=bits(2);
    if(btype===0){
      bitBuf=0; bitCnt=0;
      var len=bytes[pos]|(bytes[pos+1]<<8); pos+=4;
      for(var i=0;i<len;i++) out.push(bytes[pos++]);
    } else {
      var litTable,distTable;
      if(btype===1){
        var litLen=new Array(288),distLen=new Array(32),j;
        for(j=0;j<144;j++)litLen[j]=8;
        for(j=144;j<256;j++)litLen[j]=9;
        for(j=256;j<280;j++)litLen[j]=7;
        for(j=280;j<288;j++)litLen[j]=8;
        for(j=0;j<32;j++)distLen[j]=5;
        litTable=buildTable(litLen); distTable=buildTable(distLen);
      } else if(btype===2){
        var hlit=bits(5)+257,hdist=bits(5)+1,hclen=bits(4)+4;
        var clen=new Array(19).fill(0),k;
        for(k=0;k<hclen;k++) clen[CLEN_ORDER[k]]=bits(3);
        var clenTable=buildTable(clen);
        var lengths=new Array(hlit+hdist).fill(0),idx=0;
        while(idx<hlit+hdist){
          var sym=decode(clenTable);
          if(sym<16){ lengths[idx++]=sym; }
          else if(sym===16){
            var rep=3+bits(2),prev=lengths[idx-1];
            while(rep--) lengths[idx++]=prev;
          } else if(sym===17){
            var rep17=3+bits(3);
            while(rep17--) lengths[idx++]=0;
          } else {
            var rep18=11+bits(7);
            while(rep18--) lengths[idx++]=0;
          }
        }
        litTable=buildTable(lengths.slice(0,hlit));
        distTable=buildTable(lengths.slice(hlit));
      } else {
        throw new Error("invalid deflate block type");
      }
      for(;;){
        var s=decode(litTable);
        if(s<256){ out.push(s); }
        else if(s===256){ break; }
        else {
          var li=s-257;
          var length=LEN_BASE[li]+bits(LEN_EXTRA[li]);
          var ds=decode(distTable);
          var dist=DIST_BASE[ds]+bits(DIST_EXTRA[ds]);
          var start=out.length-dist;
          for(var m=0;m<length;m++) out.push(out[start+m]);
        }
      }
    }
  }
  return new Uint8Array(out);
}

window.__atlasInflateB64=function(b64){
  var bin=atob(b64),bytes=new Uint8Array(bin.length);
  for(var i=0;i<bin.length;i++) bytes[i]=bin.charCodeAt(i);
  return new TextDecoder("utf-8").decode(inflate(bytes));
};
})();
