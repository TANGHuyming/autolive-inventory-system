<script setup>
import { reactive } from 'vue'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'

const settings = reactive({
  language: 'en',
  timezone: 'UTC',
  emailNotifications: false,
  stockAlerts: false,
  orderUpdates: false,
  darkMode: false,
  compactMode: false,
  signature: '',
})

const languageOptions = [
  { value: 'en', label: 'English' },
  { value: 'kh', label: 'Khmer' },
  { value: 'zh', label: 'Chinese' },
]

function handleSave() {
  // Hook this into the settings store / API when available.
  console.log('Saving settings:', { ...settings })
}
</script>

<template>
  <div class="max-w-6xl mx-auto mt-10 space-y-8 px-4 sm:px-6 lg:px-8">
    <div class="flex flex-col gap-2">
      <div class="flex items-center gap-3">
        <h1 class="text-3xl font-bold tracking-tight text-foreground">Settings</h1>
        <Badge variant="secondary">Account</Badge>
      </div>
      <p class="text-muted-foreground">Manage preferences, notifications, and display options.</p>
    </div>

    <div class="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Preferences</CardTitle>
          <CardDescription>Control how the application behaves and looks.</CardDescription>
        </CardHeader>
        <CardContent class="space-y-4">
          <div class="flex items-center justify-between gap-4 rounded-lg border p-4">
            <div class="space-y-1">
              <Label>Email notifications</Label>
              <p class="text-sm text-muted-foreground">Receive updates about account activity.</p>
            </div>
            <Switch v-model="settings.emailNotifications" />
          </div>

          <Separator />

          <div class="flex items-center justify-between gap-4 rounded-lg border p-4">
            <div class="space-y-1">
              <Label>Stock alerts</Label>
              <p class="text-sm text-muted-foreground">Get notified when inventory runs low.</p>
            </div>
            <Switch v-model="settings.stockAlerts" />
          </div>

          <Separator />

          <div class="flex items-center justify-between gap-4 rounded-lg border p-4">
            <div class="space-y-1">
              <Label>Order updates</Label>
              <p class="text-sm text-muted-foreground">Notify me when order statuses change.</p>
            </div>
            <Switch v-model="settings.orderUpdates" />
          </div>

          <Separator />

          <div class="flex items-center justify-between gap-4 rounded-lg border p-4">
            <div class="space-y-1">
              <Label>Dark mode</Label>
              <p class="text-sm text-muted-foreground">Use the darker app theme when available.</p>
            </div>
            <Switch v-model="settings.darkMode" />
          </div>

          <Separator />

          <div class="flex items-center justify-between gap-4 rounded-lg border p-4">
            <div class="space-y-1">
              <Label>Compact mode</Label>
              <p class="text-sm text-muted-foreground">Reduce spacing in tables and lists.</p>
            </div>
            <Switch v-model="settings.compactMode" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Localization</CardTitle>
          <CardDescription>Choose your language and regional defaults.</CardDescription>
        </CardHeader>
        <CardContent class="grid gap-5 sm:grid-cols-2">
          <div class="grid gap-2">
            <Label for="language">Language</Label>
            <Select v-model="settings.language">
              <SelectTrigger id="language">
                <SelectValue placeholder="Select language" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="lang in languageOptions" :key="lang.value" :value="lang.value">
                  {{ lang.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="grid gap-2">
            <Label>Current timezone</Label>
            <div class="rounded-md border px-3 py-2 text-sm text-muted-foreground">
              {{ settings.timezone }}
            </div>
          </div>
        </CardContent>
      </Card>

      <div class="flex justify-end mb-10">
        <Button class="w-full sm:w-auto" @click="handleSave">Save changes</Button>
      </div>
    </div>
  </div>
</template>
