// Writes the two download QR codes used by pricing.html. Uses macOS's own generator, nothing to install.
//   swift docs/marketing/pricing/make-qr.swift
import AppKit
import CoreImage

let codes = [
  // No country in the address, so each iPhone opens its own App Store.
  ("qr-iphone.svg", "https://apps.apple.com/app/id6817678311"),
  // The referrer lets Play Console count installs that came from this price list.
  ("qr-android.svg", "https://play.google.com/store/apps/details?id=com.occasio.greetings&referrer=utm_source%3Dpricelist%26utm_medium%3Dqr"),
]

let folder = URL(fileURLWithPath: #filePath).deletingLastPathComponent()

for (name, link) in codes {
  let filter = CIFilter(name: "CIQRCodeGenerator")!
  filter.setValue(Data(link.utf8), forKey: "inputMessage")
  filter.setValue("M", forKey: "inputCorrectionLevel")
  let image = filter.outputImage!
  let bitmap = NSBitmapImageRep(cgImage: CIContext().createCGImage(image, from: image.extent)!)

  var dark: [(x: Int, y: Int)] = []
  for y in 0..<bitmap.pixelsHigh {
    for x in 0..<bitmap.pixelsWide {
      let colour = bitmap.colorAt(x: x, y: y)!.usingColorSpace(.deviceRGB)!
      if colour.redComponent < 0.5 { dark.append((x, y)) }
    }
  }
  let left = dark.map(\.x).min()!, top = dark.map(\.y).min()!
  let size = dark.map(\.x).max()! - left + 1
  let quiet = 3  // blank modules around the code; the white tile on the page adds more
  let path = dark.map { "M\($0.x - left + quiet) \($0.y - top + quiet)h1v1h-1z" }.joined()
  let box = size + quiet * 2
  let svg = """
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 \(box) \(box)" shape-rendering="crispEdges">
  <rect width="\(box)" height="\(box)" fill="#fff"/><path fill="#2A2220" d="\(path)"/></svg>
  """
  try! svg.write(to: folder.appendingPathComponent(name), atomically: true, encoding: .utf8)
  print("\(name): \(size)x\(size) modules -> \(link)")
}
