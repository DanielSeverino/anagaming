<template>
  <div
    class="auth-form-control"
    :class="{ 'is-focused': focused || modelValue, 'has-value': modelValue }"
    @click="handleFocus"
    @blur="handleBlur"
  >
    <label class="auth-label" :for="name">{{ label }}</label>
    <input
      :type="type"
      :name="name"
      :id="name"
      :aria-label="placeholder"
      :value="modelValue"
      @input="$emit('update:modelValue', $event.target.value)"
      @focus="focused = true"
      @blur="focused = false"
      autocomplete="off"
    />
    <span
      v-if="type === 'password'"
      class="i-eye"
      @click="$emit('toggle-password')"
    >
      <Icons :icon="eyeIcon" />
    </span>
  </div>
</template>

<script setup>
defineProps({
  modelValue: String,
  label: String,
  name: String,
  type: {
    type: String,
    default: "text"
  },
  placeholder: String,
  eyeIcon: {
    type: String,
    default: "heroicons-outline:eye-off"
  }
});

const focused = ref(false);
const handleFocus = () => (focused.value = true);
const handleBlur = () => (focused.value = false);
</script>
