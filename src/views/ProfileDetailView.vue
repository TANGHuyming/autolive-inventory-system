<script setup>
import { useEmployeeStore } from '@/stores/EmployeeStore'
import { storeToRefs } from 'pinia'
import { watch, ref, onMounted } from 'vue'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

const employeeStore = useEmployeeStore()
const { profile, error } = storeToRefs(employeeStore)
const { me, updateEmployee } = employeeStore
const profileEditDialog = ref(false)
const confirmProfileSaveDialog = ref(false)

// initialize with empty values to avoid referencing profile before it's loaded
const updatedProfile = ref({
  first_name: '',
  last_name: '',
  email: '',
  telephone: '',
})

// keep updatedProfile in sync when profile is loaded/changed
watch(
  profile,
  (p) => {
    if (p && p.employee_id) {
      updatedProfile.value = {
        first_name: p.employee_first_name ?? '',
        last_name: p.employee_last_name ?? '',
        email: p.employee_email ?? '',
        telephone: p.employee_telephone ?? '',
      }
    }
  },
  { immediate: true },
)

onMounted(() => {
  me()
})

function handleOpenProfileEditDialog() {
  // ensure the edit form is populated with the latest profile values when opened
  if (profile.value && profile.value.employee_id) {
    updatedProfile.value = {
      first_name: profile.value.employee_first_name ?? '',
      last_name: profile.value.employee_last_name ?? '',
      email: profile.value.employee_email ?? '',
      telephone: profile.value.employee_telephone ?? '',
    }
  }
  profileEditDialog.value = true
}

function handleProfileSave() {
  confirmProfileSaveDialog.value = true
}

async function handleConfirmProfileSave() {
  // close dialogs optimistically
  profileEditDialog.value = false
  confirmProfileSaveDialog.value = false

  // await update to ensure error is set before we act on it
  await updateEmployee(profile.value.employee_id, { ...updatedProfile.value, method: 'PUT' })

  // if the store reports no error, refresh the profile
  if (!error.value) {
    // pass true to force refresh if the store supports it
    await me(true)
  }
}
</script>

<template>
  <Dialog v-model:open="profileEditDialog">
    <DialogContent class="w-full sm:w-[80vw]">
      <DialogHeader>
        <DialogTitle>Edit Profile</DialogTitle>
        <DialogDescription>Update your profile information below.</DialogDescription>
      </DialogHeader>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4">
        <div>
          <label for="firstName" class="text-md text-primary font-semibold">First Name:</label>
          <Input
            id="firstName"
            v-model="updatedProfile.first_name"
            class="font-semibold text-foreground"
          />
        </div>

        <div>
          <label for="lastName" class="text-md text-primary font-semibold">Last Name:</label>
          <Input
            id="lastName"
            v-model="updatedProfile.last_name"
            class="font-semibold text-foreground"
          />
        </div>

        <div>
          <label for="email" class="text-md text-primary font-semibold">Email:</label>
          <Input id="email" v-model="updatedProfile.email" class="font-semibold text-foreground" />
        </div>

        <div>
          <label for="telephone" class="text-md text-primary font-semibold">Telephone:</label>
          <Input
            id="telephone"
            v-model="updatedProfile.telephone"
            class="font-semibold text-foreground"
          />
        </div>
      </div>

      <div class="flex justify-end space-x-2">
        <Button variant="outline" @click="profileEditDialog = false">Cancel</Button>
        <Button variant="default" @click="handleProfileSave">Save</Button>
      </div>
    </DialogContent>
  </Dialog>

  <Dialog v-model:open="confirmProfileSaveDialog">
    <DialogContent class="w-full sm:w-[80vw]">
      <DialogHeader>
        <DialogTitle>Confirm Save</DialogTitle>
        <DialogDescription
          >Are you sure you want to save the changes to your profile?</DialogDescription
        >
      </DialogHeader>

      <div class="flex justify-end space-x-2">
        <Button variant="outline" @click="confirmProfileSaveDialog = false">Cancel</Button>
        <Button variant="default" @click="handleConfirmProfileSave">Confirm</Button>
      </div>
    </DialogContent>
  </Dialog>

  <div class="max-w-5xl mx-auto mt-20 space-y-10">
    <div class="rounded-full w-50 h-50 overflow-hidden mx-auto">
      <img
        :src="profile.employee_avatar || '/frontGate.png'"
        :alt="`Image of ${profile.employee_name}`"
        class="object-cover w-full h-full"
      />
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6">
      <div>
        <label for="firstNameDisplay" class="text-md text-primary font-semibold">First Name:</label>
        <!-- use value binding for read-only display instead of v-model -->
        <Input
          id="firstNameDisplay"
          v-model="profile.employee_first_name"
          :disabled="true"
          class="font-semibold"
        />
      </div>

      <div>
        <label for="lastNameDisplay" class="text-md text-primary font-semibold">Last Name:</label>
        <Input
          id="lastNameDisplay"
          v-model="profile.employee_last_name"
          :disabled="true"
          class="font-semibold"
        />
      </div>

      <div>
        <label for="emailDisplay" class="text-md text-primary font-semibold">Email:</label>
        <Input
          id="emailDisplay"
          v-model="profile.employee_email"
          :disabled="true"
          class="font-semibold"
        />
      </div>

      <div>
        <label for="telephoneDisplay" class="text-md text-primary font-semibold">Telephone:</label>
        <Input
          id="telephoneDisplay"
          v-model="profile.employee_telephone"
          :disabled="true"
          class="font-semibold"
        />
      </div>
    </div>

    <div class="flex flex-col sm:flex-row gap-4 justify-center items-center">
      <Button variant="default" class="cursor-pointer w-1/2" @click="handleOpenProfileEditDialog"
        >Edit</Button
      >
    </div>
  </div>
</template>
