    function inlineMarkdown(text) {
      let s = escapeHtml(text);
      s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
      s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      s = s.replace(/__([^_]+)__/g, '<strong>$1</strong>');
      s = s.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
      s = s.replace(/(^|[^_])_([^_]+)_/g, '$1<em>$2</em>');
      s = s.replace(/\[([^\]]+)\]\(((?:https?:\/\/|mailto:)[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
      return s;
    }

    function renderMarkdown(source) {
      const lines = source.replace(/\r\n?/g, '\n').split('\n');
      const out = [];
      let paragraph = [];
      let listType = '';
      let inFence = false;
      let fence = [];

      const flushParagraph = () => {
        if (paragraph.length) out.push('<p>' + inlineMarkdown(paragraph.join(' ')) + '</p>');
        paragraph = [];
      };
      const closeList = () => {
        if (listType) out.push('</' + listType + '>');
        listType = '';
      };

      for (const line of lines) {
        if (/^```/.test(line)) {
          flushParagraph(); closeList();
          if (inFence) {
            out.push('<pre><code>' + escapeHtml(fence.join('\n')) + '</code></pre>');
            fence = [];
          }
          inFence = !inFence;
          continue;
        }
        if (inFence) { fence.push(line); continue; }
        if (!line.trim()) { flushParagraph(); closeList(); continue; }

        const heading = line.match(/^(#{1,3})\s+(.+)$/);
        if (heading) {
          flushParagraph(); closeList();
          const level = heading[1].length;
          out.push('<h' + level + '>' + inlineMarkdown(heading[2]) + '</h' + level + '>');
          continue;
        }
        const unordered = line.match(/^\s*[-*+]\s+(.+)$/);
        const ordered = line.match(/^\s*\d+[.)]\s+(.+)$/);
        if (unordered || ordered) {
          flushParagraph();
          const desired = unordered ? 'ul' : 'ol';
          if (listType !== desired) { closeList(); listType = desired; out.push('<' + listType + '>'); }
          out.push('<li>' + inlineMarkdown((unordered || ordered)[1]) + '</li>');
          continue;
        }
        const quote = line.match(/^>\s?(.*)$/);
        if (quote) {
          flushParagraph(); closeList();
          out.push('<blockquote>' + inlineMarkdown(quote[1]) + '</blockquote>');
          continue;
        }
        paragraph.push(line.trim());
      }
      if (inFence) out.push('<pre><code>' + escapeHtml(fence.join('\n')) + '</code></pre>');
      flushParagraph(); closeList();
      return out.join('\n');
    }

