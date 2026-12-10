# Points every <img> at the WebP copy of its PNG/JPG/GIF when one exists (made by scripts/make-webp.py),
# so pages load faster. Only the src of <img> tags changes: links around images (click to enlarge,
# downloads) and link-preview tags keep the original PNG/JPG.
# Without WebP copies (e.g. a local build that skipped the script) pages are left as they are.
module WebpImages
  IMG_TAG = /<img\b[^>]*>/i
  SRC = /(\ssrc=)(["'])([^"']+?)\.(png|jpe?g|gif)\2/i

  def self.rewrite(html, site)
    base = site.config["baseurl"].to_s
    prefixes = [site.config["url"].to_s + base, base].reject(&:empty?)
    html.gsub(IMG_TAG) do |tag|
      tag.sub(SRC) do
        attr, quote, path, ext = $1, $2, $3, $4
        prefix = prefixes.find { |pre| path.start_with?(pre) }
        local = prefix ? path[prefix.length..] : path
        if local.start_with?("/images/") && File.exist?(File.join(site.source, "#{local}.webp"))
          "#{attr}#{quote}#{path}.webp#{quote}"
        else
          "#{attr}#{quote}#{path}.#{ext}#{quote}"
        end
      end
    end
  end
end

Jekyll::Hooks.register [:pages, :documents], :post_render do |doc|
  next unless doc.output_ext == ".html" && doc.output
  doc.output = WebpImages.rewrite(doc.output, doc.site)
end
