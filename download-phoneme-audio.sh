#!/bin/bash
# download-phoneme-audio.sh - 下载音标音频文件脚本
# 从UCLA语音学课程网站下载音标音频文件

OUTPUT_DIR="./frontend/public/audio/phonemes"

# 创建输出目录
mkdir -p "$OUTPUT_DIR"

echo "开始下载音标音频文件..."

# 定义音标到UCLA文件名的映射
declare -A PHONEME_MAP=(
    ["iː"]="i.wav"
    ["ɪ"]="I.wav"
    ["ʊ"]="U.wav"
    ["e"]="e.wav"
    ["ɝ"]="3.wav"
    ["ə"]="schwa.wav"
    ["ʌ"]="v.wav"
    ["ɔː"]="c.wav"
    ["æ"]="ae.wav"
    ["ɑː"]="a.wav"
    ["ɒ"]="c.wav"
)

# 下载每个音标文件
for phoneme in "${!PHONEME_MAP[@]}"; do
    filename="${PHONEME_MAP[$phoneme]}"
    url="https://www.phonetics.ucla.edu/course/chapter1/vowels/audio/$filename"
    output_path="$OUTPUT_DIR/$phoneme.mp3"
    
    echo "下载 $phoneme -> $filename"
    
    # 使用curl下载文件
    if curl -s -L "$url" -o "$output_path"; then
        echo "✓ 成功下载 $phoneme"
    else
        echo "✗ 下载失败 $phoneme"
    fi
done

echo "下载完成！"
echo "文件保存在: $OUTPUT_DIR"
echo ""
echo "注意：如果某些文件下载失败，可以手动下载或使用语音合成作为备用方案。"
