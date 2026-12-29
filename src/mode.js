CodeMirror.defineMode('blood',()=>({
  startState:()=>({def:false}),
  token(stream,s){
    if(stream.eatSpace())return null;
    if(stream.match('//')){stream.skipToEnd();return 'comment'}
    if(stream.match(/^"(?:[^"\\]|\\.)*"?/))return 'string';
    if(stream.match(/^@[a-zA-Z._]+/))return 'meta';
    if(stream.match(/^\d+(?:\.\d+)?(?:[iuf]\d+)?/))return 'number';
    if(stream.match(/^[a-zA-Z_]\w*/)){
      const name=stream.current();
      if(s.def){s.def=false;return 'def'}
      if(/^(fn|type|struct|enum|layer|service|trait|let)$/.test(name)){s.def=true;return 'keyword'}
      if(/^(if|else|match|return|move|mut|needs|fails|provide|requires|ensures|where|for|loop|break|continue|in|try|catch|fail|view|linear|pub|priv|namespace|impl|is|test|assert|as|self|const|while)$/.test(name))return 'keyword';
      if(/^(false|true|None|Some)$/.test(name))return 'atom';
      if(/^([iuf]\d+|bool|str|[A-Z]\w*)$/.test(name))return 'type';
      if(stream.match(/^\s*\(/,false))return 'def';
      return 'variable';
    }
    stream.next();return null;
  },lineComment:'//'
}));
