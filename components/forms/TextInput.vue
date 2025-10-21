<template>
  <div>
    <label :for="name">{{ label }}</label>
    <input :id="name" :name="name" :type="type" @input="handleChange" :value="value" />
    <span v-if="errorMessage">{{ errorMessage }}</span>
  </div>
</template>

<script setup>
import { useField } from 'vee-validate'

const props = defineProps({
  name: {
    type: String,
    required: true,
  },
  label: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    default: 'text',
  },
})

const { value, errorMessage, handleChange } = useField(props.name)
</script>
