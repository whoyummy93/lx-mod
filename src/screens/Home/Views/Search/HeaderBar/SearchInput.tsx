import { useCallback, useRef, forwardRef, useImperativeHandle, useState } from 'react'
import { View } from 'react-native'
// import { StyleSheet } from 'react-native'
import Input, { type InputType, type InputProps } from '@/components/common/Input'
import { Icon } from '@/components/common/Icon'
import { createStyle } from '@/utils/tools'
import { M, inset } from '@/theme/mimicry'

export interface SearchInputProps {
  onChangeText: (text: string) => void
  onSubmit: (text: string) => void
  onBlur: () => void
  onTouchStart: () => void
}

export interface SearchInputType {
  setText: (text: string) => void
  // getText: () => string
  focus: () => void
  blur: () => void
}

export default forwardRef<SearchInputType, SearchInputProps>(({ onChangeText, onSubmit, onBlur, onTouchStart }, ref) => {
  // const theme = useTheme()
  const [text, setText] = useState('')
  const inputRef = useRef<InputType>(null)

  useImperativeHandle(ref, () => ({
    // getText() {
    //   return text.trim()
    // },
    setText(text) {
      setText(text)
    },
    focus() {
      inputRef.current?.focus()
    },
    blur() {
      inputRef.current?.blur()
    },
  }))

  const handleChangeText = (text: string) => {
    setText(text)
    onChangeText(text.trim())
  }

  const handleClearText = useCallback(() => {
    setText('')
    onChangeText('')
    onSubmit('')
  }, [onChangeText, onSubmit])

  const handleSubmit = useCallback<NonNullable<InputProps['onSubmitEditing']>>(({ nativeEvent: { text } }) => {
    onSubmit(text)
  }, [onSubmit])

  // 拟物皮肤：内凹胶囊搜索槽（规范 4.3：inset(20)、高 40、占位 M.text3、左侧 Icon M.text2）
  return (
    <View style={styles.container}>
      <Icon style={styles.icon} name="search-2" size={15} color={M.text2} />
      <Input
        ref={inputRef}
        placeholder="搜索音乐、歌手"
        value={text}
        onChangeText={handleChangeText}
        // style={{ ...styles.input, backgroundColor: theme['c-primary-input-background'] }}
        onBlur={onBlur}
        onSubmitEditing={handleSubmit}
        onClearText={handleClearText}
        onTouchStart={onTouchStart}
        placeholderTextColor={M.text3}
        selectionColor={M.copper}
        style={styles.input}
        clearBtn
      />
    </View>
  )
})

const styles = createStyle({
  container: {
    ...inset(20),
    height: 40,
    flexGrow: 1,
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 12,
    paddingRight: 8,
  },
  icon: {
    marginRight: 6,
  },
  input: {
    height: 40,
    paddingLeft: 0,
    paddingRight: 4,
    fontSize: 14,
    color: M.text,
  },
})
