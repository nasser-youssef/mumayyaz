/* مُمَيّز tools - core, no DOM. Everything runs in the browser; nothing is uploaded. */
(function (global) {
  'use strict';

  var MAX_IMAGES = 80;
  var MAX_PAGES = 300;
  var MAX_TOTAL_BYTES = 300 * 1024 * 1024;

  function fmtBytes(n) {
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
    return (n / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function tick() {
    return new Promise(function (resolve) { setTimeout(resolve, 0); });
  }

  function checkTotal(files) {
    var total = 0;
    for (var i = 0; i < files.length; i++) total += files[i].size;
    if (total > MAX_TOTAL_BYTES) {
      throw new Error('الحجم الكلي أكبر من ' + fmtBytes(MAX_TOTAL_BYTES) + ' - قسّمهم على دفعتين.');
    }
    return total;
  }

  function loadBitmap(file) {
    if (global.createImageBitmap && !global.MM_NO_BITMAP) {
      return global.createImageBitmap(file).catch(function () { return loadViaImage(file); });
    }
    return loadViaImage(file);
  }

  function loadViaImage(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('مش قادر أقرا الصورة: ' + file.name)); };
      img.src = url;
    });
  }

  function drawScaled(source, maxDim) {
    var sw = source.width || source.naturalWidth;
    var sh = source.height || source.naturalHeight;
    var scale = Math.min(1, maxDim / Math.max(sw, sh));
    var w = Math.max(1, Math.round(sw * scale));
    var h = Math.max(1, Math.round(sh * scale));
    var canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source, 0, 0, w, h);
    return { canvas: canvas, width: w, height: h, originalWidth: sw, originalHeight: sh };
  }

  function canvasToBlob(canvas, type, quality) {
    return new Promise(function (resolve, reject) {
      canvas.toBlob(function (blob) {
        if (blob) resolve(blob); else reject(new Error('فشل تحويل الصورة.'));
      }, type, quality);
    });
  }

  /* ---------- images -> pdf ---------- */
  async function imagesToPdf(files, options, onProgress) {
    options = options || {};
    var PDFDocument = global.PDFLib.PDFDocument;
    if (files.length > MAX_IMAGES) throw new Error('الحد الأقصى ' + MAX_IMAGES + ' صورة في المرة.');
    checkTotal(files);
    var doc = await PDFDocument.create();
    var pageSize = options.pageSize || 'a4';
    var margin = pageSize === 'fit' ? 0 : 24;
    var sizes = { a4: [595.28, 841.89], letter: [612, 792] };

    for (var i = 0; i < files.length; i++) {
      var bitmap = await loadBitmap(files[i]);
      var scaled = drawScaled(bitmap, options.maxDim || 2200);
      var blob = await canvasToBlob(scaled.canvas, 'image/jpeg', options.quality || 0.9);
      if (bitmap.close) bitmap.close();
      var bytes = new Uint8Array(await blob.arrayBuffer());
      var image = await doc.embedJpg(bytes);

      var pageW, pageH;
      if (pageSize === 'fit') {
        pageW = scaled.width * 0.75; pageH = scaled.height * 0.75;
      } else {
        var base = sizes[pageSize] || sizes.a4;
        var landscape = options.orientation === 'landscape' ||
          (options.orientation === 'auto' && scaled.width > scaled.height);
        pageW = landscape ? base[1] : base[0];
        pageH = landscape ? base[0] : base[1];
      }
      var page = doc.addPage([pageW, pageH]);
      var boxW = pageW - margin * 2, boxH = pageH - margin * 2;
      var ratio = Math.min(boxW / scaled.width, boxH / scaled.height);
      var drawW = scaled.width * ratio, drawH = scaled.height * ratio;
      page.drawImage(image, {
        x: (pageW - drawW) / 2, y: (pageH - drawH) / 2, width: drawW, height: drawH
      });
      if (onProgress) onProgress(i + 1, files.length);
      await tick();
    }
    return doc.save();
  }

  /* ---------- image compression ---------- */
  async function compressImage(file, options, onProgress) {
    options = options || {};
    var bitmap = await loadBitmap(file);
    var scaled = drawScaled(bitmap, options.maxDim || 2400);
    var type = options.format === 'png' ? 'image/png' : 'image/jpeg';
    var blob = await canvasToBlob(scaled.canvas, type, options.quality || 0.7);
    if (bitmap.close) bitmap.close();
    if (onProgress) onProgress(1, 1);
    return {
      blob: blob,
      before: file.size,
      after: blob.size,
      width: scaled.width,
      height: scaled.height,
      name: file.name.replace(/\.[^.]+$/, '') + (type === 'image/png' ? '-min.png' : '-min.jpg')
    };
  }

  /* ---------- pdf helpers ---------- */
  async function loadPdf(file) {
    var PDFDocument = global.PDFLib.PDFDocument;
    var bytes = new Uint8Array(await file.arrayBuffer());
    try {
      return await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false });
    } catch (error) {
      throw new Error('مش قادر أفتح ' + file.name + ' - يمكن الملف محمي بكلمة سر.');
    }
  }

  async function mergePdfs(files, onProgress) {
    var PDFDocument = global.PDFLib.PDFDocument;
    checkTotal(files);
    var out = await PDFDocument.create();
    var total = 0;
    for (var i = 0; i < files.length; i++) {
      var doc = await loadPdf(files[i]);
      if (total + doc.getPageCount() > MAX_PAGES) throw new Error('الحد الأقصى ' + MAX_PAGES + ' صفحة.');
      var pages = await out.copyPages(doc, doc.getPageIndices());
      pages.forEach(function (page) { out.addPage(page); });
      total += pages.length;
      if (onProgress) onProgress(i + 1, files.length);
      await tick();
    }
    return { bytes: await out.save(), pages: total };
  }

  function parseRanges(text, pageCount) {
    var picked = [];
    var parts = String(text || '').split(/[,،\s]+/).filter(Boolean);
    parts.forEach(function (part) {
      var m = part.match(/^(\d+)\s*[-–]\s*(\d+)$/);
      if (m) {
        var from = parseInt(m[1], 10), to = parseInt(m[2], 10);
        if (from > to) { var swap = from; from = to; to = swap; }
        for (var p = from; p <= to; p++) picked.push(p - 1);
      } else if (/^\d+$/.test(part)) {
        picked.push(parseInt(part, 10) - 1);
      }
    });
    picked = picked.filter(function (index) { return index >= 0 && index < pageCount; });
    var unique = [];
    picked.forEach(function (index) { if (unique.indexOf(index) === -1) unique.push(index); });
    return unique;
  }

  async function extractPages(file, rangeText, onProgress) {
    var PDFDocument = global.PDFLib.PDFDocument;
    var doc = await loadPdf(file);
    var count = doc.getPageCount();
    var indices = parseRanges(rangeText, count);
    if (!indices.length) throw new Error('النطاق فاضي أو خارج عدد الصفحات (' + count + ').');
    var out = await PDFDocument.create();
    var pages = await out.copyPages(doc, indices);
    pages.forEach(function (page) { out.addPage(page); });
    if (onProgress) onProgress(indices.length, indices.length);
    return { bytes: await out.save(), pages: indices.length, total: count };
  }

  async function editPages(file, options, onProgress) {
    var doc = await loadPdf(file);
    var count = doc.getPageCount();
    var deleteText = options.deletePages || '';
    var rotateText = options.rotatePages || '';
    var toDelete = deleteText.trim() ? parseRanges(deleteText, count) : [];
    var toRotate = rotateText.trim() ? parseRanges(rotateText, count) : doc.getPageIndices();

    toRotate.forEach(function (index) {
      if (toDelete.indexOf(index) !== -1) return;
      var page = doc.getPage(index);
      page.setRotation(global.PDFLib.degrees((page.getRotation().angle + (options.degrees || 90)) % 360));
    });
    if (toDelete.length) {
      toDelete.sort(function (a, b) { return b - a; }).forEach(function (index) { doc.removePage(index); });
    }
    if (!doc.getPageCount()) throw new Error('كل الصفحات اتحذفت - مش هينفع أطلع ملف فاضي.');
    if (onProgress) onProgress(1, 1);
    return { bytes: await doc.save(), pages: doc.getPageCount(), rotated: toRotate.length, deleted: toDelete.length };
  }

  /* ---------- pdf.js rendering ---------- */
  function pdfjs() {
    if (!global.pdfjsLib) throw new Error('محرّك قراءة الـ PDF مش محمّل.');
    global.pdfjsLib.GlobalWorkerOptions.workerSrc = global.MM_PDF_WORKER || 'assets/vendor/pdf.worker.min.js';
    return global.pdfjsLib;
  }

  async function openPdfForRender(file) {
    var lib = pdfjs();
    var bytes = new Uint8Array(await file.arrayBuffer());
    try {
      return await lib.getDocument({ data: bytes, isEvalSupported: false }).promise;
    } catch (error) {
      throw new Error('مش قادر أقرا ' + file.name + ' - يمكن الملف محمي بكلمة سر.');
    }
  }

  async function renderPageToCanvas(pdf, pageNumber, scale) {
    var page = await pdf.getPage(pageNumber);
    var viewport = page.getViewport({ scale: scale });
    var canvas = document.createElement('canvas');
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport: viewport, background: '#FFFFFF' }).promise;
    return { canvas: canvas, width: canvas.width, height: canvas.height, viewport: viewport };
  }

  async function pdfToImages(file, options, onProgress) {
    options = options || {};
    var pdf = await openPdfForRender(file);
    var total = Math.min(pdf.numPages, options.maxPages || 30);
    var scale = options.scale || 2;
    var type = options.format === 'jpeg' ? 'image/jpeg' : 'image/png';
    var results = [];
    for (var i = 1; i <= total; i++) {
      var rendered = await renderPageToCanvas(pdf, i, scale);
      var blob = await canvasToBlob(rendered.canvas, type, options.quality || 0.92);
      results.push({
        blob: blob,
        page: i,
        name: file.name.replace(/\.pdf$/i, '') + '-p' + i + (type === 'image/png' ? '.png' : '.jpg'),
        width: rendered.width,
        height: rendered.height
      });
      rendered.canvas.width = rendered.canvas.height = 0;
      if (onProgress) onProgress(i, total);
      await tick();
    }
    return { pages: results, total: pdf.numPages, rendered: total };
  }

  /* Rebuilds the PDF from rendered page images at the chosen resolution.
     Text stops being selectable - the UI says so before the user runs it. */
  async function compressPdf(file, options, onProgress) {
    options = options || {};
    var PDFDocument = global.PDFLib.PDFDocument;
    var pdf = await openPdfForRender(file);
    var dpi = options.dpi || 110;
    var quality = options.quality || 0.6;
    var total = Math.min(pdf.numPages, MAX_PAGES);
    var out = await PDFDocument.create();
    for (var i = 1; i <= total; i++) {
      var page = await pdf.getPage(i);
      var base = page.getViewport({ scale: 1 });
      var scale = dpi / 72;
      var rendered = await renderPageToCanvas(pdf, i, scale);
      var blob = await canvasToBlob(rendered.canvas, 'image/jpeg', quality);
      var bytes = new Uint8Array(await blob.arrayBuffer());
      var image = await out.embedJpg(bytes);
      var outPage = out.addPage([base.width, base.height]);
      outPage.drawImage(image, { x: 0, y: 0, width: base.width, height: base.height });
      rendered.canvas.width = rendered.canvas.height = 0;
      if (onProgress) onProgress(i, total);
      await tick();
    }
    var saved = await out.save();
    return {
      bytes: saved, pages: total, total: pdf.numPages,
      before: file.size, after: saved.length,
      saved: saved.length < file.size,
      ratio: file.size ? +(100 * (1 - saved.length / file.size)).toFixed(1) : 0
    };
  }


  /* ---------- upscale + enhance (resampling, not invented detail) ---------- */
  function gaussianBlur(data, width, height, radius) {
    var out = new Uint8ClampedArray(data.length);
    var sigma = Math.max(0.6, radius / 2);
    var size = Math.ceil(sigma * 3);
    var kernel = [], sum = 0;
    for (var k = -size; k <= size; k++) {
      var w = Math.exp(-(k * k) / (2 * sigma * sigma));
      kernel.push(w); sum += w;
    }
    for (var i = 0; i < kernel.length; i++) kernel[i] /= sum;
    var temp = new Uint8ClampedArray(data.length);
    for (var y = 0; y < height; y++) {
      for (var x = 0; x < width; x++) {
        var r = 0, g = 0, b = 0;
        for (var t = -size; t <= size; t++) {
          var sx = Math.min(width - 1, Math.max(0, x + t));
          var idx = (y * width + sx) * 4;
          var weight = kernel[t + size];
          r += data[idx] * weight; g += data[idx + 1] * weight; b += data[idx + 2] * weight;
        }
        var o = (y * width + x) * 4;
        temp[o] = r; temp[o + 1] = g; temp[o + 2] = b; temp[o + 3] = data[o + 3];
      }
    }
    for (var x2 = 0; x2 < width; x2++) {
      for (var y2 = 0; y2 < height; y2++) {
        var r2 = 0, g2 = 0, b2 = 0;
        for (var t2 = -size; t2 <= size; t2++) {
          var sy = Math.min(height - 1, Math.max(0, y2 + t2));
          var idx2 = (sy * width + x2) * 4;
          var weight2 = kernel[t2 + size];
          r2 += temp[idx2] * weight2; g2 += temp[idx2 + 1] * weight2; b2 += temp[idx2 + 2] * weight2;
        }
        var o2 = (y2 * width + x2) * 4;
        out[o2] = r2; out[o2 + 1] = g2; out[o2 + 2] = b2; out[o2 + 3] = temp[o2 + 3];
      }
    }
    return out;
  }

  function unsharp(imageData, amount, radius) {
    var blurred = gaussianBlur(imageData.data, imageData.width, imageData.height, radius);
    var data = imageData.data;
    for (var i = 0; i < data.length; i += 4) {
      data[i] = Math.min(255, Math.max(0, data[i] + amount * (data[i] - blurred[i])));
      data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + amount * (data[i + 1] - blurred[i + 1])));
      data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + amount * (data[i + 2] - blurred[i + 2])));
    }
    return imageData;
  }

  async function upscaleImage(file, options, onProgress) {
    options = options || {};
    var targetWidth = Math.round(options.width || 0);
    var maxSide = options.maxSide || 5000;
    if (!targetWidth) throw new Error('حدد العرض المطلوب.');
    var bitmap = await loadBitmap(file);
    var sw = bitmap.width || bitmap.naturalWidth;
    var sh = bitmap.height || bitmap.naturalHeight;
    var scale = targetWidth / sw;
    var targetHeight = Math.round(sh * scale);
    if (Math.max(targetWidth, targetHeight) > maxSide) {
      throw new Error('أكبر من الحد (' + maxSide + 'px) - قلل المقاس شوية.');
    }
    if (onProgress) onProgress(1, 3);
    await tick();

    var canvas = document.createElement('canvas');
    canvas.width = targetWidth; canvas.height = targetHeight;
    var ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, targetWidth, targetHeight);
    ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);
    if (bitmap.close) bitmap.close();
    if (onProgress) onProgress(2, 3);
    await tick();

    var pixels = ctx.getImageData(0, 0, targetWidth, targetHeight);
    if (options.sharpen > 0) unsharp(pixels, options.sharpen, options.radius || 1.2);
    ctx.putImageData(pixels, 0, 0);
    if (onProgress) onProgress(3, 3);

    var type = options.format === 'png' ? 'image/png' : 'image/jpeg';
    var blob = await canvasToBlob(canvas, type, options.quality || 0.92);
    return {
      blob: blob,
      before: file.size,
      after: blob.size,
      from: sw + 'x' + sh,
      to: targetWidth + 'x' + targetHeight,
      scale: +scale.toFixed(2),
      name: file.name.replace(/\.[^.]+$/, '') + '-up' + (type === 'image/png' ? '.png' : '.jpg')
    };
  }

  /* ---------- image format conversion ---------- */
  var FORMATS = {
    'image/jpeg': { ext: '.jpg', label: 'JPG' },
    'image/png': { ext: '.png', label: 'PNG' },
    'image/webp': { ext: '.webp', label: 'WEBP' }
  };

  function looksHeic(file) {
    var name = (file.name || '').toLowerCase();
    return /^image\/hei[cf]/.test(file.type || '') || /\.(heic|heif)$/.test(name);
  }

  async function convertImage(file, options, onProgress) {
    var target = options && options.format;
    if (!FORMATS_OK(target)) { throw new Error('اختار صيغة الأول.'); }
    var quality = (options && options.quality) || 0.9;
    var maxDim = (options && options.maxDim) || 0;
    if (onProgress) onProgress(0.1);
    var source;
    try {
      source = await loadBitmap(file);
    } catch (error) {
      if (looksHeic(file)) {
        throw new Error('المتصفح ده مش بيفك صور HEIC. حوّلها من الموبايل (مشاركة ← تصدير JPG) أو افتح الصفحة في Safari.');
      }
      throw error;
    }
    if (onProgress) onProgress(0.4);
    var w = source.width || source.naturalWidth;
    var h = source.height || source.naturalHeight;
    if (maxDim && Math.max(w, h) > maxDim) {
      var scale = maxDim / Math.max(w, h);
      w = Math.max(1, Math.round(w * scale));
      h = Math.max(1, Math.round(h * scale));
    }
    var canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    var ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    if (target === 'image/jpeg') { ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, w, h); }
    ctx.drawImage(source, 0, 0, w, h);
    if (source.close) { try { source.close(); } catch (e) {} }
    if (onProgress) onProgress(0.7);
    var blob = await canvasToBlob(canvas, target, target === 'image/png' ? undefined : quality);
    if (!blob) { throw new Error('المتصفح مش قادر يطلع ' + FORMATS[target].label + '.'); }
    if (onProgress) onProgress(1);
    return {
      blob: blob,
      width: w,
      height: h,
      format: target,
      name: file.name.replace(/\.[^.]+$/, '') + FORMATS[target].ext
    };
  }

  function FORMATS_OK(target) { return !!(target && FORMATS[target]); }

  /* ---------- QR ---------- */
  function escapeWifi(value) {
    return String(value || '').replace(/([\\;,:"])/g, '\\$1');
  }

  function wifiPayload(options) {
    var ssid = (options && options.ssid || '').trim();
    if (!ssid) { throw new Error('اكتب اسم الشبكة.'); }
    var type = (options && options.security) || 'WPA';
    var pass = (options && options.password || '');
    if (type !== 'nopass' && !pass) { throw new Error('اكتب باسورد الشبكة، أو اختار شبكة مفتوحة.'); }
    var out = 'WIFI:T:' + (type === 'nopass' ? 'nopass' : type) + ';S:' + escapeWifi(ssid) + ';';
    if (type !== 'nopass') { out += 'P:' + escapeWifi(pass) + ';'; }
    if (options && options.hidden) { out += 'H:true;'; }
    return out + ';';
  }

  function qrMatrix(text, ecLevel) {
    if (!text) { throw new Error('اكتب حاجة تتكتب في الكود.'); }
    if (typeof global.qrcode !== 'function') { throw new Error('مكتبة الكود مش محمّلة.'); }
    var qr = global.qrcode(0, ecLevel || 'M');
    qr.addData(text);
    qr.make();
    return qr;
  }

  function drawQr(qr, canvas, options) {
    var scale = (options && options.scale) || 8;
    var quiet = (options && options.quiet != null ? options.quiet : 4);
    var count = qr.getModuleCount();
    var size = (count + quiet * 2) * scale;
    canvas.width = size; canvas.height = size;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = (options && options.dark) || '#0B0B0B';
    for (var r = 0; r < count; r++) {
      for (var c = 0; c < count; c++) {
        if (qr.isDark(r, c)) {
          ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
        }
      }
    }
    return { size: size, modules: count };
  }

  global.MM = {
    fmtBytes: fmtBytes,
    imagesToPdf: imagesToPdf,
    compressImage: compressImage,
    mergePdfs: mergePdfs,
    extractPages: extractPages,
    editPages: editPages,
    pdfToImages: pdfToImages,
    compressPdf: compressPdf,
    upscaleImage: upscaleImage,
    convertImage: convertImage,
    wifiPayload: wifiPayload,
    qrMatrix: qrMatrix,
    drawQr: drawQr,
    parseRanges: parseRanges,
    limits: { MAX_IMAGES: MAX_IMAGES, MAX_PAGES: MAX_PAGES, MAX_TOTAL_BYTES: MAX_TOTAL_BYTES }
  };
})(typeof window !== 'undefined' ? window : globalThis);
