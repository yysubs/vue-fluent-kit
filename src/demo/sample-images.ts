/** 演示用图片：内联 SVG 数据地址，演示站不依赖外部图片资源 */

function svgDataUri(svg: string): string {
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

/** 400×200 的横向风景图，用于对比裁切方式 */
export const demoLandscapeSrc = svgDataUri(
  '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200" viewBox="0 0 400 200">' +
    '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ec8f5"/><stop offset="1" stop-color="#e6f2fc"/></linearGradient></defs>' +
    '<rect width="400" height="200" fill="url(#sky)"/>' +
    '<circle cx="322" cy="54" r="24" fill="#ffd23f"/>' +
    '<path d="M0 150 70 78l62 58 52-44 72 72 58-50 86 86H0Z" fill="#5aa877"/>' +
    '<path d="M0 168 64 126l70 34 60-22 82 32 50-16 74 48H0Z" fill="#3b8460"/>' +
    '<rect y="172" width="400" height="28" fill="#3b8fd6"/>' +
    '<rect y="176" width="400" height="4" fill="#ffffff" opacity=".45"/>' +
    '</svg>',
)

/** 200×200 的正方形抽象头像，用于对比形状 */
export const demoPortraitSrc = svgDataUri(
  '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">' +
    '<rect width="200" height="200" fill="#dbe8f7"/>' +
    '<circle cx="100" cy="78" r="36" fill="#0f6cbd"/>' +
    '<path d="M36 200c8-46 34-66 64-66s56 20 64 66Z" fill="#0f6cbd"/>' +
    '</svg>',
)
